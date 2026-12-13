import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, map, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { RolUsuario, Usuario } from '../models/usuario.model';

interface ApiResponse<T> {
  exito: boolean;
  mensaje: string;
  datos: T;
}

interface UsuarioApi {
  idUsuario: number;
  username: string;
  email: string;
  rol: string | { nombre: string };
}

interface RegistroUsuario {
  username: string;
  email: string;
  password: string;
}

interface ActualizacionPerfil {
  email: string;
  password?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly storageKey = 'foro_usuario_sesion';
  private readonly tokenKey = 'foro_basic_token';
  private readonly http = inject(HttpClient);
  private readonly usuarioActualSubject = new BehaviorSubject<Usuario | null>(this.cargarSesion());
  readonly usuarioActual$: Observable<Usuario | null> = this.usuarioActualSubject.asObservable();

  get usuarioActual(): Usuario | null {
    return this.usuarioActualSubject.value;
  }

  get basicToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  estaAutenticado(): boolean {
    return this.usuarioActualSubject.value !== null;
  }

  tieneRol(rolesPermitidos: RolUsuario[]): boolean {
    const user = this.usuarioActualSubject.value;
    return user !== null && rolesPermitidos.includes(user.rol);
  }

  login(identificador: string, password: string): Observable<{ exito: boolean; mensaje: string }> {
    return this.http.post<ApiResponse<UsuarioApi>>(`${environment.usuariosApiUrl}/login`, {
      username: identificador,
      password
    }).pipe(
      map(response => {
        if (!response.exito || !response.datos) {
          throw new Error(response.mensaje || 'No se pudo iniciar sesión.');
        }
        const usuario = this.mapUsuario(response.datos);
        localStorage.setItem(this.tokenKey, this.crearTokenBasic(usuario.username, password));
        this.guardarSesion(usuario);
        return { exito: true, mensaje: response.mensaje };
      })
    );
  }

  registrar(nuevo: RegistroUsuario): Observable<Usuario> {
    return this.http.post<UsuarioApi>(environment.usuariosApiUrl, {
      ...nuevo,
      rol: { nombre: 'USUARIO' }
    }).pipe(
      map(usuario => this.mapUsuario(usuario))
    );
  }

  actualizarPerfil(datos: ActualizacionPerfil): Observable<Usuario> {
    const actual = this.usuarioActualSubject.value;
    if (!actual) {
      throw new Error('No hay sesión activa.');
    }

    return this.http.put<UsuarioApi>(`${environment.usuariosApiUrl}/${actual.idUsuario}`, {
      username: actual.username,
      email: datos.email,
      password: datos.password
    }).pipe(
      map(usuario => this.mapUsuario(usuario)),
      tap(usuario => {
        if (datos.password) {
          localStorage.setItem(this.tokenKey, this.crearTokenBasic(usuario.username, datos.password));
        }
        this.guardarSesion(usuario);
      })
    );
  }

  solicitarRecuperacion(email: string): Observable<{ exito: boolean; mensaje: string }> {
    return this.http.post<ApiResponse<null>>(
      `${environment.usuariosApiUrl}/password-reset/request`,
      { email }
    ).pipe(map(response => this.mapActionResponse(response, 'No se pudo solicitar la recuperación.')));
  }

  logout(): void {
    localStorage.removeItem(this.storageKey);
    localStorage.removeItem(this.tokenKey);
    this.usuarioActualSubject.next(null);
  }

  private cargarSesion(): Usuario | null {
    const data = localStorage.getItem(this.storageKey);
    if (!data || !localStorage.getItem(this.tokenKey)) {
      localStorage.removeItem(this.storageKey);
      localStorage.removeItem(this.tokenKey);
      return null;
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(data);
    } catch (error) {
      if (!(error instanceof SyntaxError)) {
        throw error;
      }
      localStorage.removeItem(this.storageKey);
      localStorage.removeItem(this.tokenKey);
      return null;
    }
    if (typeof parsed !== 'object' || parsed === null) {
      localStorage.removeItem(this.storageKey);
      localStorage.removeItem(this.tokenKey);
      return null;
    }
    const usuario = parsed as Partial<Usuario>;
    if (typeof usuario.idUsuario !== 'number' || typeof usuario.username !== 'string'
      || typeof usuario.email !== 'string' || !this.esRol(usuario.rol)) {
      localStorage.removeItem(this.storageKey);
      localStorage.removeItem(this.tokenKey);
      return null;
    }
    return {
      idUsuario: usuario.idUsuario,
      username: usuario.username,
      email: usuario.email,
      rol: usuario.rol
    };
  }

  private guardarSesion(usuario: Usuario): void {
    localStorage.setItem(this.storageKey, JSON.stringify(usuario));
    this.usuarioActualSubject.next(usuario);
  }

  private mapUsuario(usuario: UsuarioApi): Usuario {
    const rol = typeof usuario.rol === 'string' ? usuario.rol : usuario.rol?.nombre;
    if (!this.esRol(rol)) {
      throw new Error(`El servidor devolvió un rol no reconocido: ${rol}`);
    }
    return {
      idUsuario: usuario.idUsuario,
      username: usuario.username,
      email: usuario.email,
      rol
    };
  }

  private mapActionResponse(
    response: ApiResponse<null>,
    fallback: string
  ): { exito: boolean; mensaje: string } {
    if (!response.exito) {
      throw new Error(response.mensaje || fallback);
    }
    return { exito: true, mensaje: response.mensaje };
  }

  private esRol(rol: unknown): rol is RolUsuario {
    return rol === 'ADMIN' || rol === 'MODERADOR' || rol === 'USUARIO';
  }

  private crearTokenBasic(username: string, password: string): string {
    const bytes = new TextEncoder().encode(`${username}:${password}`);
    const binary = Array.from(bytes, byte => String.fromCharCode(byte)).join('');
    return `Basic ${btoa(binary)}`;
  }
}
