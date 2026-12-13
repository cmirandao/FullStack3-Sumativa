import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { environment } from '../../environments/environment';
import { authErrorInterceptor } from '../interceptors/auth-error.interceptor';
import { ModeracionService } from './moderacion.service';

describe('ModeracionService', () => {
  let service: ModeracionService;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('foro_usuario_sesion', JSON.stringify({
      idUsuario: 1,
      username: 'moderador',
      email: 'moderador@example.com',
      rol: 'MODERADOR'
    }));
    localStorage.setItem('foro_basic_token', 'Basic dGVzdA==');
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authErrorInterceptor])),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(ModeracionService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('updates publication state through the moderation API using Basic Auth', () => {
    service.actualizarEstadoPublicacion(12, 'BANEADO').subscribe();
    const request = http.expectOne(
      `${environment.moderacionApiUrl}/publicaciones/12/estado?estado=BANEADO`
    );
    expect(request.request.method).toBe('PUT');
    expect(request.request.headers.get('Authorization')).toBe('Basic dGVzdA==');
    request.flush(null);
  });

  it('updates comment state through the moderation API', () => {
    service.actualizarEstadoComentario(7, 'ACTIVO').subscribe();
    const request = http.expectOne(
      `${environment.moderacionApiUrl}/comentarios/7/estado?estado=ACTIVO`
    );
    expect(request.request.method).toBe('PUT');
    request.flush(null);
  });

  it.each([401, 403, 500])('surfaces moderation API HTTP %i errors', status => {
    let message = '';
    service.actualizarEstadoComentario(7, 'BANEADO').subscribe({
      error: (error: Error) => message = error.message
    });
    http.expectOne(
      `${environment.moderacionApiUrl}/comentarios/7/estado?estado=BANEADO`
    ).flush({}, { status, statusText: 'Failure' });
    expect(message).not.toBe('');
  });
});
