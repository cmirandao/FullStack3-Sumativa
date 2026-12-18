import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BehaviorSubject, of, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Publicacion } from '../../models/foro.model';
import { ForoService } from '../../services/foro.service';
import { ModeracionService } from '../../services/moderacion.service';
import { ModeracionComponent } from './moderacion.component';

const publicacion: Publicacion = {
  idPublicacion: 1,
  idCategoria: 4,
  titulo: 'Tema moderable',
  contenido: 'Contenido de prueba',
  autor: 'caro',
  fechaCreacion: '2026-12-01 10:00',
  estado: 'ACTIVO',
  comentarios: [{
    idComentario: 3,
    idPublicacion: 1,
    autor: 'usuario',
    contenido: 'Comentario',
    fechaCreacion: '2026-12-01 10:30',
    estado: 'ACTIVO'
  }]
};

describe('ModeracionComponent', () => {
  let fixture: ComponentFixture<ModeracionComponent>;
  let component: ModeracionComponent;
  let foroService: {
    publicaciones$: BehaviorSubject<Publicacion[]>;
    cargarCategorias: ReturnType<typeof vi.fn>;
    cargarPublicaciones: ReturnType<typeof vi.fn>;
    obtenerCategoriaPorId: ReturnType<typeof vi.fn>;
    actualizarEstadoPublicacion: ReturnType<typeof vi.fn>;
    actualizarEstadoComentario: ReturnType<typeof vi.fn>;
  };
  let moderacionService: {
    actualizarEstadoPublicacion: ReturnType<typeof vi.fn>;
    actualizarEstadoComentario: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    foroService = {
      publicaciones$: new BehaviorSubject([publicacion]),
      cargarCategorias: vi.fn(() => of([])),
      cargarPublicaciones: vi.fn(() => of([publicacion])),
      obtenerCategoriaPorId: vi.fn(() => ({ nombre: 'Seguridad' })),
      actualizarEstadoPublicacion: vi.fn(),
      actualizarEstadoComentario: vi.fn()
    };
    moderacionService = {
      actualizarEstadoPublicacion: vi.fn(() => of(undefined)),
      actualizarEstadoComentario: vi.fn(() => of(undefined))
    };
    await TestBed.configureTestingModule({
      imports: [ModeracionComponent],
      providers: [
        { provide: ForoService, useValue: foroService },
        { provide: ModeracionService, useValue: moderacionService }
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(ModeracionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('loads publications and resolves category names', () => {
    expect(component.publicaciones).toEqual([publicacion]);
    expect(foroService.cargarCategorias).toHaveBeenCalledOnce();
    expect(foroService.cargarPublicaciones).toHaveBeenCalledOnce();
    expect(component.nombreCategoria(4)).toBe('Seguridad');
  });

  it('calls moderation actions for both entity types', () => {
    foroService.actualizarEstadoPublicacion.mockReturnValue([{
      ...publicacion,
      estado: 'BANEADO'
    }]);
    foroService.actualizarEstadoComentario.mockReturnValue([{
      ...publicacion,
      comentarios: [{ ...publicacion.comentarios[0], estado: 'BANEADO' }]
    }]);

    component.toggleBanPublicacion(1, 'BANEADO');
    component.toggleBanComentario(3, 'BANEADO');
    fixture.detectChanges();

    expect(moderacionService.actualizarEstadoPublicacion).toHaveBeenCalledWith(1, 'BANEADO');
    expect(moderacionService.actualizarEstadoComentario).toHaveBeenCalledWith(3, 'BANEADO');
    expect(foroService.actualizarEstadoPublicacion).toHaveBeenCalledWith(1, 'BANEADO');
    expect(foroService.actualizarEstadoComentario).toHaveBeenCalledWith(3, 'BANEADO');
    expect(foroService.cargarPublicaciones).toHaveBeenCalledOnce();
    expect(fixture.nativeElement.textContent).toContain('BANEADO');
  });

  it('renders restored publication and comment states immediately', () => {
    component.publicaciones = [{
      ...publicacion,
      estado: 'BANEADO',
      comentarios: [{ ...publicacion.comentarios[0], estado: 'BANEADO' }]
    }];
    foroService.actualizarEstadoPublicacion.mockReturnValue([publicacion]);
    foroService.actualizarEstadoComentario.mockReturnValue([publicacion]);

    component.toggleBanPublicacion(1, 'ACTIVO');
    component.toggleBanComentario(3, 'ACTIVO');
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('ACTIVO');
  });

  it('surfaces errors from loading and moderation requests', () => {
    moderacionService.actualizarEstadoPublicacion.mockReturnValue(
      throwError(() => new Error('Forbidden'))
    );
    component.toggleBanPublicacion(1, 'BANEADO');
    expect(component.mensajeError).toBe('Forbidden');
  });
});
