import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { Publicacion } from '../../models/foro.model';
import { ForoService } from '../../services/foro.service';

@Component({
  selector: 'app-moderacion',
  imports: [CommonModule],
  templateUrl: './moderacion.component.html'
})
export class ModeracionComponent implements OnInit {
  private readonly foroService = inject(ForoService);
  publicaciones: Publicacion[] = [];
  mensajeError = '';

  ngOnInit(): void {
    this.foroService.publicaciones$.subscribe(lista => this.publicaciones = lista);
    this.foroService.cargarPublicaciones().subscribe({
      error: (error: Error) => this.mensajeError = error.message
    });
  }

  nombreCategoria(idCategoria: number): string {
    return this.foroService.obtenerCategoriaPorId(idCategoria)?.nombre ?? 'General';
  }

  toggleBanPublicacion(idPublicacion: number): void {
    this.foroService.alternarBanPublicacion(idPublicacion).subscribe({
      error: (error: Error) => this.mensajeError = error.message
    });
  }

  toggleBanComentario(idPublicacion: number, idComentario: number): void {
    this.foroService.alternarBanComentario(idPublicacion, idComentario).subscribe({
      error: (error: Error) => this.mensajeError = error.message
    });
  }
}
