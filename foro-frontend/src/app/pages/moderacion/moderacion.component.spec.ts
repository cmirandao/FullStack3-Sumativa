import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BehaviorSubject, of, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Publicacion } from '../../models/foro.model';
import { ForoService } from '../../services/foro.service';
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
    cargarPublicaciones: ReturnType<typeof vi.fn>;
    obtenerCategoriaPorId: ReturnType<typeof vi.fn>;
    alternarBanPublicacion: ReturnType<typeof vi.fn>;
    alternarBanComentario: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    foroService = {
      publicaciones$: new BehaviorSubject([publicacion]),
      cargarPublicaciones: vi.fn(() => of([publicacion])),
      obtenerCategoriaPorId: vi.fn(() => ({ nombre: 'Seguridad' })),
      alternarBanPublicacion: vi.fn(() => of([publicacion])),
      alternarBanComentario: vi.fn(() => of([publicacion]))
    };
    await TestBed.configureTestingModule({
      imports: [ModeracionComponent],
      providers: [{ provide: ForoService, useValue: foroService }]
    }).compileComponents();
    fixture = TestBed.createComponent(ModeracionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('loads publications and resolves category names', () => {
    expect(component.publicaciones).toEqual([publicacion]);
    expect(foroService.cargarPublicaciones).toHaveBeenCalledOnce();
    expect(component.nombreCategoria(4)).toBe('Seguridad');
  });

  it('calls moderation actions for both entity types', () => {
    component.toggleBanPublicacion(1);
    component.toggleBanComentario(1, 3);
    expect(foroService.alternarBanPublicacion).toHaveBeenCalledWith(1);
    expect(foroService.alternarBanComentario).toHaveBeenCalledWith(1, 3);
  });

  it('surfaces errors from loading and moderation requests', () => {
    foroService.alternarBanPublicacion.mockReturnValue(throwError(() => new Error('Forbidden')));
    component.toggleBanPublicacion(1);
    expect(component.mensajeError).toBe('Forbidden');
  });
});
