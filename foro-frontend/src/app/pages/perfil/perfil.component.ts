import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

const passwordPattern = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,24}$/;

@Component({
  selector: 'app-perfil',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './perfil.component.html'
})
export class PerfilComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  authService = inject(AuthService);
  mensaje = '';
  esError = false;

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    nuevaPassword: ['', [Validators.pattern(passwordPattern)]]
  });

  ngOnInit(): void {
    const actual = this.authService.usuarioActual;
    if (actual) {
      this.form.patchValue({ email: actual.email });
    }
  }

  get pw() {
    return this.form.controls.nuevaPassword;
  }

  onSubmit(): void {
    this.mensaje = '';
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { email, nuevaPassword } = this.form.getRawValue();
    this.authService.actualizarPerfil({
      email: email.trim(),
      password: nuevaPassword || undefined
    }).subscribe({
      next: () => {
        this.esError = false;
        this.mensaje = 'Perfil actualizado correctamente.';
        this.form.controls.nuevaPassword.reset('');
      },
      error: (error: Error) => {
        this.esError = true;
        this.mensaje = error.message;
      }
    });
  }
}
