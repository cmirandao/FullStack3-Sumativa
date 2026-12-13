import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthService } from '../../services/auth.service';
import { RegistroComponent } from './registro.component';

describe('RegistroComponent', () => {
  let fixture: ComponentFixture<RegistroComponent>;
  let component: RegistroComponent;
  let authService: { registrar: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    authService = { registrar: vi.fn(() => of({
      idUsuario: 2,
      username: 'nuevo',
      email: 'nuevo@example.com',
      rol: 'USUARIO' as const
    })) };
    await TestBed.configureTestingModule({
      imports: [RegistroComponent],
      providers: [provideRouter([]), { provide: AuthService, useValue: authService }]
    }).compileComponents();
    fixture = TestBed.createComponent(RegistroComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it.each([
    'Cort1*',
    'Clave123456789012345678901*',
    'ClaveSegura*',
    '12345678*',
    'Clave1234'
  ])('rejects password %s unless it meets all password rules', password => {
    component.form.setValue({
      username: 'nuevo',
      email: 'nuevo@example.com',
      password
    });
    expect(component.pw.invalid).toBe(true);
  });

  it('submits a valid new account and navigates to login', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate');
    component.form.setValue({
      username: 'nuevo',
      email: 'nuevo@example.com',
      password: 'Clave123*'
    });
    component.onSubmit();
    expect(authService.registrar).toHaveBeenCalledWith({
      username: 'nuevo',
      email: 'nuevo@example.com',
      password: 'Clave123*'
    });
    expect(navigate).toHaveBeenCalledWith(['/login']);
  });

  it('displays API errors', () => {
    authService.registrar.mockReturnValue(throwError(() => new Error('Usuario duplicado')));
    component.form.setValue({
      username: 'nuevo',
      email: 'nuevo@example.com',
      password: 'Clave123*'
    });
    component.onSubmit();
    expect(component.esError).toBe(true);
    expect(component.mensajeEstado).toBe('Usuario duplicado');
  });
});
