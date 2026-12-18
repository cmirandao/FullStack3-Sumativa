import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Publicacion } from '../../models/foro.model';
import { Usuario } from '../../models/usuario.model';
import { AuthService } from '../../services/auth.service';
import { ForoService } from '../../services/foro.service';
import { ForoComponent } from './foro.component';

const usuario: Usuario = {
  idUsuario: 1,
  username: 'caro',
  email: 'caro@example.com',
  rol: 'USUARIO'
};

const publicaciones: Publicacion[] = [
  {
    idPublicacion: 1,
    idCategoria: 2,
    titulo: 'Tema de Angular',
    contenido: 'Contenido válido para el foro.',
    autor: 'caro',
    fechaCreacion: '2026-12-01 10:00',
    estado: 'ACTIVO',
    comentarios: []
  }
];

describe('ForoComponent', () => {
  let fixture: ComponentFixture<ForoComponent>;
  let component: ForoComponent;
  let authService: { usuarioActual: Usuario | null; usuarioActual$: Observable<Usuario | null> };
  let foroService: {
    categorias: { idCategoria: number; nombre: string; descripcion: string; icono: string }[];
    publicaciones$: BehaviorSubject<Publicacion[]>;
    cargarCategorias: ReturnType<typeof vi.fn>;
    cargarPublicaciones: ReturnType<typeof vi.fn>;
    obtenerCategoriaPorId: ReturnType<typeof vi.fn>;
    crearPublicacion: ReturnType<typeof vi.fn>;
    agregarComentario: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    authService = { usuarioActual: usuario, usuarioActual$: of(usuario) };
    foroService = {
      categorias: [1, 2, 3, 4, 5].map(idCategoria => ({
        idCategoria,
        nombre: `Categoría ${idCategoria}`,
        descripcion: '',
        icono: 'bi-chat-dots'
      })),
      publicaciones$: new BehaviorSubject<Publicacion[]>([]),
      cargarCategorias: vi.fn(() => of([])),
      cargarPublicaciones: vi.fn(() => of([])),
      obtenerCategoriaPorId: vi.fn(id => foroService.categorias.find(categoria => categoria.idCategoria === id)),
      crearPublicacion: vi.fn(() => of([])),
      agregarComentario: vi.fn(() => of([]))
    };
    await TestBed.configureTestingModule({
      imports: [ForoComponent],
      providers: [
        { provide: AuthService, useValue: authService },
        { provide: ForoService, useValue: foroService }
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(ForoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('loads categories and publications and filters the five categories', () => {
    expect(foroService.cargarCategorias).toHaveBeenCalledOnce();
    expect(foroService.cargarPublicaciones).toHaveBeenCalledOnce();
    foroService.cargarPublicaciones.mockReturnValue(of(publicaciones));
    component.seleccionarCategoria('TODAS');
    expect(component.publicaciones).toEqual(publicaciones);
    expect(component.publicacionesFiltradas).toEqual(publicaciones);
    for (const idCategoria of [1, 2, 3, 4, 5]) {
      component.seleccionarCategoria(idCategoria);
      expect(foroService.cargarPublicaciones).toHaveBeenLastCalledWith({ idCategoria });
    }
    component.seleccionarCategoria('TODAS');
    expect(foroService.cargarPublicaciones).toHaveBeenLastCalledWith({});
  });

  it('searches and resets to the selected category when the query is cleared', () => {
    component.textoBusqueda = 'angular';
    component.buscarPublicaciones();
    expect(foroService.cargarPublicaciones).toHaveBeenLastCalledWith({ q: 'angular' });
    component.categoriaSeleccionada = 3;
    component.textoBusqueda = '';
    component.buscarPublicaciones();
    expect(component.categoriaSeleccionada).toBe(3);
    expect(foroService.cargarPublicaciones).toHaveBeenLastCalledWith({ idCategoria: 3 });
  });

  it('rejects invalid publication content and posts valid content', () => {
    component.formPublicacion.setValue({
      idCategoria: 2,
      titulo: '    ',
      contenido: 'contenido suficiente'
    });
    component.crearTema();
    expect(foroService.crearPublicacion).not.toHaveBeenCalled();

    component.formPublicacion.setValue({
      idCategoria: 2,
      titulo: 'Título válido',
      contenido: 'Contenido suficiente para publicar.'
    });
    component.crearTema();
    expect(foroService.crearPublicacion).toHaveBeenCalledWith({
      idCategoria: 2,
      titulo: 'Título válido',
      contenido: 'Contenido suficiente para publicar.'
    });
    expect(component.formPublicacion.controls.titulo.value).toBe('');
  });

  it('renders a newly created publication immediately', () => {
    const nuevaPublicacion = {
      ...publicaciones[0],
      idPublicacion: 2,
      titulo: 'Tema inmediato'
    };
    foroService.crearPublicacion.mockReturnValue(of([nuevaPublicacion, ...publicaciones]));
    component.formPublicacion.setValue({
      idCategoria: 2,
      titulo: 'Tema inmediato',
      contenido: 'Contenido suficiente para publicar.'
    });

    component.crearTema();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Tema inmediato');
  });

  it('validates comment length, submits valid comments and reports errors', () => {
    component.textosComentario[1] = '  ';
    component.publicarComentario(1);
    expect(component.errorComentario[1]).toContain('3 y 500');
    component.textosComentario[1] = 'Comentario';
    component.publicarComentario(1);
    expect(foroService.agregarComentario).toHaveBeenCalledWith(1, 'Comentario');
    expect(component.textosComentario[1]).toBe('');

    foroService.agregarComentario.mockReturnValue(throwError(() => new Error('No autorizado')));
    component.textosComentario[1] = 'Comentario válido';
    component.publicarComentario(1);
    expect(component.mensajeError).toBe('No autorizado');
  });

  it('renders a newly added comment immediately', () => {
    component.publicaciones = publicaciones;
    const comentario = {
      idComentario: 8,
      idPublicacion: 1,
      autor: 'caro',
      contenido: 'Comentario inmediato',
      fechaCreacion: '2026-12-01 11:00',
      estado: 'ACTIVO' as const
    };
    foroService.agregarComentario.mockReturnValue(of([{
      ...publicaciones[0],
      comentarios: [comentario]
    }]));
    component.textosComentario[1] = 'Comentario inmediato';

    component.publicarComentario(1);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Comentario inmediato');
  });

  it('does not post when there is no authenticated user and captures loading errors', () => {
    authService.usuarioActual = null;
    component.crearTema();
    component.publicarComentario(1);
    expect(foroService.crearPublicacion).not.toHaveBeenCalled();
    expect(foroService.agregarComentario).not.toHaveBeenCalled();

    foroService.cargarPublicaciones.mockReturnValue(throwError(() => new Error('Servidor no disponible')));
    component.textoBusqueda = 'backend';
    component.buscarPublicaciones();
    expect(component.mensajeError).toBe('Servidor no disponible');
  });
});
