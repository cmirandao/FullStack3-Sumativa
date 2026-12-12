import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthService } from '../../services/auth.service';
import { LoginComponent } from './login.component';

describe('LoginComponent', () => {
  let fixture: ComponentFixture<LoginComponent>;
  let component: LoginComponent;
  let authService: { login: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    authService = { login: vi.fn(() => of({ exito: true, mensaje: 'ok' })) };
    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [provideRouter([]), { provide: AuthService, useValue: authService }]
    }).compileComponents();
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('requires a valid username or email and password', () => {
    component.form.setValue({ identificador: 'invalid email', password: '' });
    component.onSubmit();
    expect(component.form.invalid).toBe(true);
    expect(authService.login).not.toHaveBeenCalled();
  });

  it('submits credentials and navigates to the forum', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate');
    component.form.setValue({ identificador: 'caro@example.com', password: 'Clave1*' });
    component.onSubmit();
    expect(authService.login).toHaveBeenCalledWith('caro@example.com', 'Clave1*');
    expect(navigate).toHaveBeenCalledWith(['/foro']);
  });

  it('shows API errors', () => {
    authService.login.mockReturnValue(throwError(() => new Error('Credenciales no válidas')));
    component.form.setValue({ identificador: 'caro', password: 'Clave1*' });
    component.onSubmit();
    expect(component.mensajeError).toBe('Credenciales no válidas');
  });

  it('accepts a username as an identifier', () => {
    component.form.setValue({ identificador: 'usuario_1', password: 'Clave1*' });
    component.onSubmit();
    expect(authService.login).toHaveBeenCalled();
  });
});
