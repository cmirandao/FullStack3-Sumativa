import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, forkJoin, map, of, switchMap, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { Categoria, Comentario, Publicacion } from '../models/foro.model';
import { AuthService } from './auth.service';

interface CategoriaApi {
  idCategoria: number;
  nombre: string;
  descripcion: string;
}

interface PublicacionApi {
  idPublicacion: number;
  titulo: string;
  contenido: string;
  fechaCreacion: string | number[];
  estado: 'ACTIVO' | 'BANEADO';
  idUsuario: number;
  categoria: CategoriaApi;
}

interface ComentarioApi {
  idComentario: number;
  idPublicacion: number;
  idUsuario: number;
  contenido: string;
  fechaComentario: string | number[];
  estado: 'ACTIVO' | 'BANEADO';
}

export interface FiltroPublicaciones {
  idCategoria?: number;
  q?: string;
}

@Injectable({ providedIn: 'root' })
export class ForoService {
  private readonly http = inject(HttpClient);
  private readonly authService = inject(AuthService);
  private readonly baseUrl = environment.foroApiUrl;
  private readonly publicacionesSubject = new BehaviorSubject<Publicacion[]>([]);
  readonly publicaciones$: Observable<Publicacion[]> = this.publicacionesSubject.asObservable();
  categorias: Categoria[] = [];
  private filtroActual: FiltroPublicaciones = {};

  get publicacionesActuales(): Publicacion[] {
    return this.publicacionesSubject.value;
  }

  cargarCategorias(): Observable<Categoria[]> {
    return this.http.get<CategoriaApi[]>(`${this.baseUrl}/categorias`).pipe(
      map(categorias => categorias.map(categoria => ({
        ...categoria,
        icono: this.iconoCategoria(categoria.idCategoria)
      }))),
      tap(categorias => this.categorias = categorias)
    );
  }

  cargarPublicaciones(filtro?: FiltroPublicaciones): Observable<Publicacion[]> {
    if (filtro) {
      this.filtroActual = filtro;
    }
    let url = `${this.baseUrl}/publicaciones`;
    let params = new HttpParams();
    if (this.filtroActual.q?.trim()) {
      url = `${this.baseUrl}/publicaciones/buscar`;
      params = params.set('q', this.filtroActual.q.trim());
    } else if (this.filtroActual.idCategoria !== undefined) {
      url = `${this.baseUrl}/publicaciones/categoria/${this.filtroActual.idCategoria}`;
    }

    return this.http.get<PublicacionApi[]>(url, { params }).pipe(
      switchMap(publicaciones => publicaciones.length
        ? forkJoin(publicaciones.map(publicacion => this.cargarComentarios(publicacion)))
        : of([])),
      tap(publicaciones => this.publicacionesSubject.next(publicaciones))
    );
  }

  obtenerCategoriaPorId(idCategoria: number): Categoria | undefined {
    return this.categorias.find(categoria => categoria.idCategoria === idCategoria);
  }

  crearPublicacion(datos: { idCategoria: number; titulo: string; contenido: string }): Observable<Publicacion[]> {
    const usuario = this.authService.usuarioActual;
    if (!usuario) {
      throw new Error('Inicia sesión para publicar.');
    }
    return this.http.post<PublicacionApi>(`${this.baseUrl}/publicaciones`, {
      titulo: datos.titulo.trim(),
      contenido: datos.contenido.trim(),
      estado: 'ACTIVO',
      idUsuario: usuario.idUsuario,
      categoria: { idCategoria: datos.idCategoria }
    }).pipe(map(publicacion => {
      const nuevaPublicacion = this.mapPublicacion(publicacion);
      if (this.coincideConFiltroActual(nuevaPublicacion)) {
        this.publicacionesSubject.next([nuevaPublicacion, ...this.publicacionesActuales]);
      }
      return this.publicacionesActuales;
    }));
  }

  agregarComentario(idPublicacion: number, contenido: string): Observable<Publicacion[]> {
    const usuario = this.authService.usuarioActual;
    if (!usuario) {
      throw new Error('Inicia sesión para comentar.');
    }
    return this.http.post<ComentarioApi>(`${this.baseUrl}/comentarios`, {
      idPublicacion,
      idUsuario: usuario.idUsuario,
      contenido: contenido.trim(),
      estado: 'ACTIVO'
    }).pipe(map(comentario => {
      const nuevoComentario = this.mapComentario(comentario);
      const publicaciones = this.publicacionesActuales.map(publicacion =>
        publicacion.idPublicacion === nuevoComentario.idPublicacion
          ? { ...publicacion, comentarios: [...publicacion.comentarios, nuevoComentario] }
          : publicacion
      );
      this.publicacionesSubject.next(publicaciones);
      return publicaciones;
    }));
  }

  actualizarEstadoPublicacion(idPublicacion: number, estado: 'ACTIVO' | 'BANEADO'): Publicacion[] {
    const publicaciones = this.publicacionesActuales.map(publicacion =>
      publicacion.idPublicacion === idPublicacion
        ? { ...publicacion, estado }
        : publicacion
    );
    this.publicacionesSubject.next(publicaciones);
    return publicaciones;
  }

  actualizarEstadoComentario(idComentario: number, estado: 'ACTIVO' | 'BANEADO'): Publicacion[] {
    const publicaciones = this.publicacionesActuales.map(publicacion => ({
      ...publicacion,
      comentarios: publicacion.comentarios.map(comentario =>
        comentario.idComentario === idComentario
          ? { ...comentario, estado }
          : comentario
      )
    }));
    this.publicacionesSubject.next(publicaciones);
    return publicaciones;
  }

  private cargarComentarios(publicacion: PublicacionApi): Observable<Publicacion> {
    return this.http.get<ComentarioApi[]>(
      `${this.baseUrl}/comentarios/publicacion/${publicacion.idPublicacion}`
    ).pipe(
      map(comentarios => ({
        ...this.mapPublicacion(publicacion),
        comentarios: comentarios.map(comentario => this.mapComentario(comentario))
      }))
    );
  }

  private mapPublicacion(publicacion: PublicacionApi): Publicacion {
    return {
      idPublicacion: publicacion.idPublicacion,
      idCategoria: publicacion.categoria.idCategoria,
      titulo: publicacion.titulo,
      contenido: publicacion.contenido,
      autor: this.nombreUsuario(publicacion.idUsuario),
      fechaCreacion: this.formatearFecha(publicacion.fechaCreacion),
      estado: publicacion.estado,
      comentarios: []
    };
  }

  private mapComentario(comentario: ComentarioApi): Comentario {
    return {
      idComentario: comentario.idComentario,
      idPublicacion: comentario.idPublicacion,
      autor: this.nombreUsuario(comentario.idUsuario),
      contenido: comentario.contenido,
      fechaCreacion: this.formatearFecha(comentario.fechaComentario),
      estado: comentario.estado
    };
  }

  private coincideConFiltroActual(publicacion: Publicacion): boolean {
    if (this.filtroActual.idCategoria !== undefined
      && publicacion.idCategoria !== this.filtroActual.idCategoria) {
      return false;
    }
    const q = this.filtroActual.q?.trim().toLocaleLowerCase();
    return !q || publicacion.titulo.toLocaleLowerCase().includes(q);
  }

  private nombreUsuario(idUsuario: number): string {
    const usuarioActual = this.authService.usuarioActual;
    return usuarioActual?.idUsuario === idUsuario ? usuarioActual.username : `Usuario ${idUsuario}`;
  }

  private formatearFecha(fecha: string | number[]): string {
    if (typeof fecha === 'string') {
      return fecha.replace('T', ' ').slice(0, 16);
    }
    const [year, month, day, hour = 0, minute = 0] = fecha;
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  }

  private iconoCategoria(idCategoria: number): string {
    const iconos = ['bi-diagram-3', 'bi-cloud', 'bi-window-stack', 'bi-database-gear', 'bi-chat-dots'];
    return iconos[idCategoria - 1] ?? 'bi-chat-dots';
  }
}
