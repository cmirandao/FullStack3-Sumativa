import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { Publicacion } from '../../models/foro.model';
import { ForoService } from '../../services/foro.service';
import { EstadoModeracion, ModeracionService } from '../../services/moderacion.service';
import { forkJoin, switchMap } from 'rxjs';

@Component({
  selector: 'app-moderacion',
  imports: [CommonModule],
  templateUrl: './moderacion.component.html'
})
export class ModeracionComponent implements OnInit {
  private readonly foroService = inject(ForoService);
  private readonly moderacionService = inject(ModeracionService);
  publicaciones: Publicacion[] = [];
  mensajeError = '';

  ngOnInit(): void {
    this.foroService.publicaciones$.subscribe(lista => this.publicaciones = lista);
    forkJoin([
      this.foroService.cargarCategorias(),
      this.foroService.cargarPublicaciones()
    ]).subscribe({
      error: (error: Error) => this.mensajeError = error.message
    });
  }

  nombreCategoria(idCategoria: number): string {
    return this.foroService.obtenerCategoriaPorId(idCategoria)?.nombre ?? 'General';
  }

  toggleBanPublicacion(idPublicacion: number, estado: EstadoModeracion): void {
    this.moderacionService.actualizarEstadoPublicacion(idPublicacion, estado)
      .pipe(switchMap(() => this.foroService.cargarPublicaciones()))
      .subscribe({
      error: (error: Error) => this.mensajeError = error.message
    });
  }

  toggleBanComentario(idComentario: number, estado: EstadoModeracion): void {
    this.moderacionService.actualizarEstadoComentario(idComentario, estado)
      .pipe(switchMap(() => this.foroService.cargarPublicaciones()))
      .subscribe({
      error: (error: Error) => this.mensajeError = error.message
    });
  }
}
