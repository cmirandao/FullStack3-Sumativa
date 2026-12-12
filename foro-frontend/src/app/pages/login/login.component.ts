import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html'
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  mensajeError = '';

  form = this.fb.nonNullable.group({
    identificador: ['', [Validators.required, Validators.pattern(/^(?:[A-Za-z0-9_]{4,25}|[^\s@]+@[^\s@]+\.[^\s@]+)$/)]],
    password: ['', [Validators.required]]
  });

  onSubmit(): void {
    this.mensajeError = '';
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { identificador, password } = this.form.getRawValue();
    this.authService.login(identificador.trim(), password).subscribe({
      next: () => void this.router.navigate(['/foro']),
      error: (error: Error) => this.mensajeError = error.message
    });
  }
}
