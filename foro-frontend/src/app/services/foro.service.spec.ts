import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { environment } from '../../environments/environment';
import { authErrorInterceptor } from '../interceptors/auth-error.interceptor';
import { AuthService } from './auth.service';
import { ForoService } from './foro.service';

const publicacion = {
  idPublicacion: 11,
  titulo: 'Título de prueba',
  contenido: 'Contenido de prueba',
  fechaCreacion: '2026-12-01T10:30:00',
  estado: 'ACTIVO' as const,
  idUsuario: 1,
  categoria: { idCategoria: 2, nombre: 'Frontend', descripcion: 'UI' }
};

const comentario = {
  idComentario: 3,
  idPublicacion: 11,
  idUsuario: 8,
  contenido: 'Buen aporte',
  fechaComentario: [2026, 12, 1, 11, 45],
  estado: 'ACTIVO' as const
};

describe('ForoService', () => {
  let service: ForoService;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('foro_usuario_sesion', JSON.stringify({
      idUsuario: 1,
      username: 'caro',
      email: 'caro@example.com',
      rol: 'USUARIO'
    }));
    localStorage.setItem('foro_basic_token', 'Basic dGVzdA==');
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authErrorInterceptor])),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(ForoService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('loads categories and assigns presentation icons', () => {
    let icon = '';
    service.cargarCategorias().subscribe(categorias => icon = categorias[0].icono);
    const request = http.expectOne(`${environment.foroApiUrl}/categorias`);
    expect(request.request.method).toBe('GET');
    request.flush([{ idCategoria: 1, nombre: 'Arquitectura', descripcion: 'Servicios' }]);
    expect(icon).toBe('bi-diagram-3');
    expect(service.obtenerCategoriaPorId(1)?.nombre).toBe('Arquitectura');
    expect(service.obtenerCategoriaPorId(99)).toBeUndefined();
  });

  it('loads posts and their comments while mapping backend entities', () => {
    let result: typeof service.publicacionesActuales = [];
    service.cargarPublicaciones().subscribe(publicaciones => result = publicaciones);
    http.expectOne(`${environment.foroApiUrl}/publicaciones`).flush([publicacion]);
    http.expectOne(`${environment.foroApiUrl}/comentarios/publicacion/11`).flush([comentario]);
    expect(result[0]).toMatchObject({
      idPublicacion: 11,
      idCategoria: 2,
      autor: 'caro',
      fechaCreacion: '2026-12-01 10:30'
    });
    expect(result[0].comentarios[0]).toMatchObject({
      idComentario: 3,
      autor: 'Usuario 8',
      fechaCreacion: '2026-12-01 11:45'
    });
  });

  it('uses the category and text-search endpoints', () => {
    service.cargarPublicaciones({ idCategoria: 2 }).subscribe();
    http.expectOne(`${environment.foroApiUrl}/publicaciones/categoria/2`).flush([]);
    service.cargarPublicaciones({ q: 'angular' }).subscribe();
    http.expectOne(request => request.url === `${environment.foroApiUrl}/publicaciones/buscar`
      && request.params.get('q') === 'angular').flush([]);
  });

  it('posts a publication with the authenticated user and reloads the feed', () => {
    service.crearPublicacion({ idCategoria: 2, titulo: 'Nuevo tema', contenido: 'Texto de prueba' }).subscribe();
    const createRequest = http.expectOne(`${environment.foroApiUrl}/publicaciones`);
    expect(createRequest.request.method).toBe('POST');
    expect(createRequest.request.body).toEqual({
      titulo: 'Nuevo tema',
      contenido: 'Texto de prueba',
      estado: 'ACTIVO',
      idUsuario: 1,
      categoria: { idCategoria: 2 }
    });
    createRequest.flush(publicacion);
    http.expectOne(`${environment.foroApiUrl}/publicaciones`).flush([]);
  });

  it('posts a comment with the authenticated user and reloads the feed', () => {
    service.agregarComentario(11, 'Comentario nuevo').subscribe();
    const createRequest = http.expectOne(`${environment.foroApiUrl}/comentarios`);
    expect(createRequest.request.method).toBe('POST');
    expect(createRequest.request.body).toEqual({
      idPublicacion: 11,
      idUsuario: 1,
      contenido: 'Comentario nuevo',
      estado: 'ACTIVO'
    });
    createRequest.flush(comentario);
    http.expectOne(`${environment.foroApiUrl}/publicaciones`).flush([]);
  });

  it('toggles publication and comment moderation through their REST endpoints', () => {
    service.cargarPublicaciones().subscribe();
    http.expectOne(`${environment.foroApiUrl}/publicaciones`).flush([publicacion]);
    http.expectOne(`${environment.foroApiUrl}/comentarios/publicacion/11`).flush([comentario]);

    service.alternarBanPublicacion(11).subscribe();
    const postState = http.expectOne(request => request.url === `${environment.foroApiUrl}/publicaciones/11/estado`);
    expect(postState.request.params.get('estado')).toBe('BANEADO');
    postState.flush({});
    http.expectOne(`${environment.foroApiUrl}/publicaciones`).flush([]);

    service.cargarPublicaciones().subscribe();
    http.expectOne(`${environment.foroApiUrl}/publicaciones`).flush([{
      ...publicacion,
      estado: 'BANEADO'
    }]);
    http.expectOne(`${environment.foroApiUrl}/comentarios/publicacion/11`).flush([comentario]);
    service.alternarBanComentario(11, 3).subscribe();
    const commentState = http.expectOne(request => request.url === `${environment.foroApiUrl}/comentarios/3/estado`);
    expect(commentState.request.params.get('estado')).toBe('BANEADO');
    commentState.flush({});
    http.expectOne(`${environment.foroApiUrl}/publicaciones`).flush([]);
  });

  it('restores a banned publication and comment to active', () => {
    service.cargarPublicaciones().subscribe();
    http.expectOne(`${environment.foroApiUrl}/publicaciones`).flush([{
      ...publicacion,
      estado: 'BANEADO'
    }]);
    http.expectOne(`${environment.foroApiUrl}/comentarios/publicacion/11`).flush([{
      ...comentario,
      estado: 'BANEADO'
    }]);

    service.alternarBanPublicacion(11).subscribe();
    const postState = http.expectOne(request => request.url === `${environment.foroApiUrl}/publicaciones/11/estado`);
    expect(postState.request.params.get('estado')).toBe('ACTIVO');
    postState.flush({});
    http.expectOne(`${environment.foroApiUrl}/publicaciones`).flush([]);

    service.cargarPublicaciones().subscribe();
    http.expectOne(`${environment.foroApiUrl}/publicaciones`).flush([publicacion]);
    http.expectOne(`${environment.foroApiUrl}/comentarios/publicacion/11`).flush([{
      ...comentario,
      estado: 'BANEADO'
    }]);
    service.alternarBanComentario(11, 3).subscribe();
    const commentState = http.expectOne(request => request.url === `${environment.foroApiUrl}/comentarios/3/estado`);
    expect(commentState.request.params.get('estado')).toBe('ACTIVO');
    commentState.flush({});
    http.expectOne(`${environment.foroApiUrl}/publicaciones`).flush([]);
  });

  it.each([401, 403, 500])('surfaces an HTTP %i error from category loading', status => {
    let error = '';
    service.cargarCategorias().subscribe({ error: (value: Error) => error = value.message });
    http.expectOne(`${environment.foroApiUrl}/categorias`).flush({}, { status, statusText: 'Failure' });
    expect(error.length).toBeGreaterThan(0);
  });

  it('rejects writes without a session and moderation of missing content', () => {
    TestBed.inject(AuthService).logout();
    expect(() => service.crearPublicacion({ idCategoria: 1, titulo: 'Tema', contenido: 'Contenido' })).toThrow();
    expect(() => service.alternarBanPublicacion(999)).toThrow();
    expect(() => service.alternarBanComentario(999, 999)).toThrow();
  });
});
