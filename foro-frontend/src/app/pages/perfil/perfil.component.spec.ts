import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Observable, of, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Usuario } from '../../models/usuario.model';
import { AuthService } from '../../services/auth.service';
import { PerfilComponent } from './perfil.component';

const usuario: Usuario = {
  idUsuario: 8,
  username: 'caro',
  email: 'caro@example.com',
  rol: 'USUARIO'
};

describe('PerfilComponent', () => {
  let fixture: ComponentFixture<PerfilComponent>;
  let component: PerfilComponent;
  let authService: { usuarioActual: Usuario; usuarioActual$: Observable<Usuario>; actualizarPerfil: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    authService = {
      usuarioActual: usuario,
      usuarioActual$: of(usuario),
      actualizarPerfil: vi.fn(() => of(usuario))
    };
    await TestBed.configureTestingModule({
      imports: [PerfilComponent],
      providers: [{ provide: AuthService, useValue: authService }]
    }).compileComponents();
    fixture = TestBed.createComponent(PerfilComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('initializes the email and validates required email format', () => {
    expect(component.form.controls.email.value).toBe('caro@example.com');
    component.form.controls.email.setValue('inválido');
    component.onSubmit();
    expect(component.form.invalid).toBe(true);
    expect(authService.actualizarPerfil).not.toHaveBeenCalled();
  });

  it('allows an empty optional password and updates the profile', () => {
    component.form.setValue({ email: 'nuevo@example.com', nuevaPassword: '' });
    component.onSubmit();
    expect(authService.actualizarPerfil).toHaveBeenCalledWith({
      email: 'nuevo@example.com',
      password: undefined
    });
    expect(component.mensaje).toBe('Perfil actualizado correctamente.');
  });

  it('validates all password rules when a new password is provided', () => {
    component.form.setValue({ email: 'caro@example.com', nuevaPassword: 'sin-numero*' });
    component.onSubmit();
    expect(component.form.controls.nuevaPassword.invalid).toBe(true);
    expect(authService.actualizarPerfil).not.toHaveBeenCalled();
  });

  it('shows update errors', () => {
    authService.actualizarPerfil.mockReturnValue(throwError(() => new Error('Sin permisos')));
    component.form.setValue({ email: 'caro@example.com', nuevaPassword: '' });
    component.onSubmit();
    expect(component.esError).toBe(true);
    expect(component.mensaje).toBe('Sin permisos');
  });
});
