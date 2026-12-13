import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export type EstadoModeracion = 'ACTIVO' | 'BANEADO';

@Injectable({ providedIn: 'root' })
export class ModeracionService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.moderacionApiUrl;

  actualizarEstadoPublicacion(idPublicacion: number, estado: EstadoModeracion): Observable<void> {
    const params = new HttpParams().set('estado', estado);
    return this.http.put<void>(
      `${this.baseUrl}/publicaciones/${idPublicacion}/estado`,
      null,
      { params }
    );
  }

  actualizarEstadoComentario(idComentario: number, estado: EstadoModeracion): Observable<void> {
    const params = new HttpParams().set('estado', estado);
    return this.http.put<void>(
      `${this.baseUrl}/comentarios/${idComentario}/estado`,
      null,
      { params }
    );
  }
}
