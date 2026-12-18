import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Publicacion } from '../../models/foro.model';
import { AuthService } from '../../services/auth.service';
import { ForoService } from '../../services/foro.service';

@Component({
  selector: 'app-foro',
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink],
  templateUrl: './foro.component.html',
  styleUrl: './foro.component.css'
})
export class ForoComponent implements OnInit {
  foroService = inject(ForoService);
  authService = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  private readonly changeDetectorRef = inject(ChangeDetectorRef);
  categoriaSeleccionada: number | 'TODAS' = 'TODAS';
  textoBusqueda = '';
  publicaciones: Publicacion[] = [];
  mensajeError = '';
  textosComentario: Record<number, string> = {};
  errorComentario: Record<number, string> = {};

  formPublicacion = this.fb.nonNullable.group({
    idCategoria: [1, [Validators.required]],
    titulo: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(120), Validators.pattern(/\S/)]],
    contenido: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(1000), Validators.pattern(/\S/)]]
  });

  ngOnInit(): void {
    this.foroService.publicaciones$.subscribe(lista => this.actualizarPublicaciones(lista));
    this.foroService.cargarCategorias().subscribe({
      next: categorias => {
        this.foroService.categorias = categorias;
        this.changeDetectorRef.markForCheck();
      },
      error: (error: Error) => this.mensajeError = error.message
    });
    this.foroService.cargarPublicaciones().subscribe({
      next: publicaciones => this.actualizarPublicaciones(publicaciones),
      error: (error: Error) => this.mensajeError = error.message
    });
  }

  get publicacionesFiltradas(): Publicacion[] {
    if (this.categoriaSeleccionada === 'TODAS') {
      return this.publicaciones;
    }
    return this.publicaciones.filter(pub => pub.idCategoria === this.categoriaSeleccionada);
  }

  seleccionarCategoria(id: number | 'TODAS'): void {
    this.categoriaSeleccionada = id;
    this.textoBusqueda = '';
    const filtro = id === 'TODAS' ? {} : { idCategoria: id };
    this.cargarPublicaciones(filtro);
  }

  buscarPublicaciones(): void {
    const q = this.textoBusqueda.trim();
    if (!q) {
      this.seleccionarCategoria(this.categoriaSeleccionada);
      return;
    }
    this.cargarPublicaciones({ q });
  }

  nombreCategoria(idCategoria: number): string {
    return this.foroService.obtenerCategoriaPorId(idCategoria)?.nombre ?? 'General';
  }

  crearTema(): void {
    if (!this.authService.usuarioActual) {
      return;
    }
    if (this.formPublicacion.invalid) {
      this.formPublicacion.markAllAsTouched();
      return;
    }

    const { idCategoria, titulo, contenido } = this.formPublicacion.getRawValue();
    this.foroService.crearPublicacion({
      idCategoria: Number(idCategoria),
      titulo,
      contenido
    }).subscribe({
      next: publicaciones => {
        this.actualizarPublicaciones(publicaciones);
        this.mensajeError = '';
        this.formPublicacion.patchValue({ titulo: '', contenido: '' });
        this.formPublicacion.markAsUntouched();
      },
      error: (error: Error) => this.mensajeError = error.message
    });
  }

  publicarComentario(idPublicacion: number): void {
    if (!this.authService.usuarioActual) {
      return;
    }
    const texto = (this.textosComentario[idPublicacion] || '').trim();
    if (texto.length < 3 || texto.length > 500) {
      this.errorComentario[idPublicacion] = 'El comentario debe tener entre 3 y 500 caracteres.';
      return;
    }

    this.foroService.agregarComentario(idPublicacion, texto).subscribe({
      next: publicaciones => {
        this.actualizarPublicaciones(publicaciones);
        this.errorComentario[idPublicacion] = '';
        this.textosComentario[idPublicacion] = '';
        this.mensajeError = '';
      },
      error: (error: Error) => this.mensajeError = error.message
    });
  }

  private cargarPublicaciones(filtro: { idCategoria?: number; q?: string }): void {
    this.foroService.cargarPublicaciones(filtro).subscribe({
      next: publicaciones => this.actualizarPublicaciones(publicaciones),
      error: (error: Error) => this.mensajeError = error.message
    });
  }

  private actualizarPublicaciones(publicaciones: Publicacion[]): void {
    this.publicaciones = publicaciones;
    this.changeDetectorRef.markForCheck();
    this.changeDetectorRef.detectChanges();
  }
}
