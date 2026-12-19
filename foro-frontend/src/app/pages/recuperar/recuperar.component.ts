import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-recuperar',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './recuperar.component.html'
})
export class RecuperarComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  mensaje = '';
  esError = false;
  completado = false;

  solicitudForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]]
  });

  solicitar(): void {
    this.mensaje = '';
    this.esError = false;
    if (this.solicitudForm.invalid) {
      this.solicitudForm.markAllAsTouched();
      return;
    }
    this.authService.solicitarRecuperacion(this.solicitudForm.controls.email.value).subscribe({
      next: response => {
        this.esError = false;
        this.completado = true;
        this.mensaje = response.mensaje;
      },
      error: (error: Error) => {
        this.esError = true;
        this.mensaje = error?.message || 'No se pudo procesar la solicitud.';
      }
    });
  }
}
