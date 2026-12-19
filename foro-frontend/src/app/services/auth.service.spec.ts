import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { environment } from '../../environments/environment';
import { authErrorInterceptor } from '../interceptors/auth-error.interceptor';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authErrorInterceptor])),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('maps login response and persists session and Basic token', () => {
    let response: { exito: boolean; mensaje: string } | undefined;
    service.login('caro', 'Clave1*').subscribe(value => response = value);
    const request = http.expectOne(`${environment.usuariosApiUrl}/login`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ username: 'caro', password: 'Clave1*' });
    expect(request.request.headers.has('Authorization')).toBe(false);
    request.flush({
      exito: true,
      mensaje: 'Inicio de sesión exitoso',
      datos: { idUsuario: 4, username: 'caro', email: 'caro@example.com', rol: 'USUARIO' }
    });

    expect(response?.exito).toBe(true);
    expect(service.usuarioActual).toEqual({
      idUsuario: 4,
      username: 'caro',
      email: 'caro@example.com',
      rol: 'USUARIO'
    });
    expect(service.basicToken).toBe(`Basic ${btoa('caro:Clave1*')}`);
    expect(service.tieneRol(['USUARIO'])).toBe(true);
    expect(JSON.parse(localStorage.getItem('foro_usuario_sesion') ?? '{}').password).toBeUndefined();
  });

  it('encodes Basic credentials containing non-ASCII characters as UTF-8', () => {
    service.login('caro', 'Clave1é*').subscribe();
    const request = http.expectOne(`${environment.usuariosApiUrl}/login`);
    request.flush({
      exito: true,
      mensaje: 'Inicio de sesión exitoso',
      datos: { idUsuario: 4, username: 'caro', email: 'caro@example.com', rol: 'USUARIO' }
    });
    const bytes = new TextEncoder().encode('caro:Clave1é*');
    const expected = `Basic ${btoa(Array.from(bytes, byte => String.fromCharCode(byte)).join(''))}`;
    expect(service.basicToken).toBe(expected);
  });

  it('posts registration payload and maps the returned role object', () => {
    let registeredUsername = '';
    service.registrar({ username: 'nuevo', email: 'nuevo@example.com', password: 'Clave1*' })
      .subscribe(usuario => registeredUsername = usuario.username);
    const request = http.expectOne(environment.usuariosApiUrl);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      username: 'nuevo',
      email: 'nuevo@example.com',
      password: 'Clave1*',
      rol: { nombre: 'USUARIO' }
    });
    request.flush({
      idUsuario: 7,
      username: 'nuevo',
      email: 'nuevo@example.com',
      rol: { nombre: 'USUARIO' }
    });
    expect(registeredUsername).toBe('nuevo');
  });

  it('requests a password reset without attaching stored Basic credentials', () => {
    localStorage.setItem('foro_usuario_sesion', JSON.stringify({
      idUsuario: 4,
      username: 'caro',
      email: 'caro@example.com',
      rol: 'USUARIO'
    }));
    localStorage.setItem('foro_basic_token', 'Basic dGVzdA==');
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authErrorInterceptor])),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);

    service.solicitarRecuperacion('persona@example.com').subscribe();
    const request = http.expectOne(`${environment.usuariosApiUrl}/password-reset/request`);
    expect(request.request.method).toBe('POST');
    expect(request.request.headers.has('Authorization')).toBe(false);
    expect(request.request.body).toEqual({ email: 'persona@example.com' });
    request.flush({ exito: true, mensaje: 'Instrucciones enviadas.', datos: null });
  });

  it('preserves the password reset server message for an error response', () => {
    let message = '';
    service.solicitarRecuperacion('desconocido@example.com').subscribe({
      error: (error: Error) => message = error.message
    });
    http.expectOne(`${environment.usuariosApiUrl}/password-reset/request`).flush({
      exito: false,
      mensaje: 'El correo ingresado no está registrado.',
      datos: null
    }, { status: 404, statusText: 'Not Found' });

    expect(message).toBe('El correo ingresado no está registrado.');
  });

  it('updates profile with Basic Auth and retains session state', () => {
    localStorage.setItem('foro_usuario_sesion', JSON.stringify({
      idUsuario: 5,
      username: 'caro',
      email: 'caro@example.com',
      rol: 'USUARIO'
    }));
    localStorage.setItem('foro_basic_token', 'Basic dGVzdA==');
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authErrorInterceptor])),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
    service.actualizarPerfil({ email: 'nuevo@example.com' }).subscribe();
    const request = http.expectOne(`${environment.usuariosApiUrl}/5`);
    expect(request.request.method).toBe('PUT');
    expect(request.request.headers.get('Authorization')).toBe('Basic dGVzdA==');
    expect(request.request.body).toEqual({
      username: 'caro',
      email: 'nuevo@example.com',
      password: undefined
    });
    request.flush({
      idUsuario: 5,
      username: 'caro',
      email: 'nuevo@example.com',
      rol: 'USUARIO'
    });
    expect(service.usuarioActual?.email).toBe('nuevo@example.com');
  });

  it('updates stored Basic credentials when changing the password', () => {
    localStorage.setItem('foro_usuario_sesion', JSON.stringify({
      idUsuario: 5,
      username: 'caro',
      email: 'caro@example.com',
      rol: 'USUARIO'
    }));
    localStorage.setItem('foro_basic_token', 'Basic dGVzdA==');
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authErrorInterceptor])),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
    service.actualizarPerfil({ email: 'caro@example.com', password: 'NuevaClave1*' }).subscribe();
    const request = http.expectOne(`${environment.usuariosApiUrl}/5`);
    request.flush({
      idUsuario: 5,
      username: 'caro',
      email: 'caro@example.com',
      rol: 'USUARIO'
    });
    expect(service.basicToken).toBe(`Basic ${btoa('caro:NuevaClave1*')}`);
  });

  it.each([401, 403, 500])('surfaces a clear HTTP %i error', status => {
    let error = '';
    service.login('caro', 'bad').subscribe({ error: (value: Error) => error = value.message });
    http.expectOne(`${environment.usuariosApiUrl}/login`).flush({}, { status, statusText: 'Failure' });
    expect(error.length).toBeGreaterThan(0);
  });

  it('reports authentication, role, and logout state', () => {
    expect(service.estaAutenticado()).toBe(false);
    expect(service.tieneRol(['ADMIN'])).toBe(false);
    service.logout();
    expect(service.basicToken).toBeNull();
    expect(service.usuarioActual).toBeNull();
  });

  it('reports network and missing-resource errors clearly', () => {
    let networkError = '';
    service.login('caro', 'bad').subscribe({ error: (value: Error) => networkError = value.message });
    http.expectOne(`${environment.usuariosApiUrl}/login`).error(new ProgressEvent('error'));
    expect(networkError).toContain('No se pudo conectar');

    let missingError = '';
    service.login('caro', 'bad').subscribe({ error: (value: Error) => missingError = value.message });
    http.expectOne(`${environment.usuariosApiUrl}/login`).flush({}, { status: 404, statusText: 'Not Found' });
    expect(missingError).toContain('no existe');
  });

  it('rejects profile updates without a logged-in user', () => {
    expect(() => service.actualizarPerfil({ email: 'nuevo@example.com' })).toThrow('No hay sesión activa.');
  });

  it('clears migrated or malformed sessions that cannot authenticate requests', () => {
    localStorage.setItem('foro_usuario_sesion', JSON.stringify({
      idUsuario: 3,
      username: 'caro',
      email: 'caro@example.com',
      rol: 'USUARIO'
    }));
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authErrorInterceptor])),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
    expect(service.usuarioActual).toBeNull();
    expect(localStorage.getItem('foro_usuario_sesion')).toBeNull();

    localStorage.setItem('foro_usuario_sesion', '{');
    localStorage.setItem('foro_basic_token', 'Basic dGVzdA==');
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authErrorInterceptor])),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
    expect(service.usuarioActual).toBeNull();
    expect(localStorage.getItem('foro_basic_token')).toBeNull();
  });
});
