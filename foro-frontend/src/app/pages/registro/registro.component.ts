import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

const passwordPattern = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,24}$/;

@Component({
  selector: 'app-registro',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './registro.component.html'
})
export class RegistroComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  mensajeEstado = '';
  esError = false;

  form = this.fb.nonNullable.group({
    username: ['', [Validators.required, Validators.minLength(4), Validators.maxLength(25), Validators.pattern(/^[a-zA-Z0-9_]+$/)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.pattern(passwordPattern)]]
  });

  get pw() {
    return this.form.controls.password;
  }

  onSubmit(): void {
    this.mensajeEstado = '';
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.authService.registrar(this.form.getRawValue()).subscribe({
      next: () => {
        this.esError = false;
        this.mensajeEstado = 'Usuario registrado correctamente. Ya puedes iniciar sesión.';
        void this.router.navigate(['/login']);
      },
      error: (error: Error) => {
        this.esError = true;
        this.mensajeEstado = error.message;
      }
    });
  }
}
