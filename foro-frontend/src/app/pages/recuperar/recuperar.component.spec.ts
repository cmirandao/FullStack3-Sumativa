import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Subject, of, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthService } from '../../services/auth.service';
import { RecuperarComponent } from './recuperar.component';

describe('RecuperarComponent', () => {
  let fixture: ComponentFixture<RecuperarComponent>;
  let component: RecuperarComponent;
  let authService: {
    solicitarRecuperacion: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    authService = {
      solicitarRecuperacion: vi.fn(() => of({
        exito: true,
        mensaje: 'Se ha enviado un correo de recuperación.'
      }))
    };
    await TestBed.configureTestingModule({
      imports: [RecuperarComponent],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: authService }
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(RecuperarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('validates email and requests recovery instructions', () => {
    component.solicitudForm.controls.email.setValue('not-an-email');
    component.solicitar();
    expect(component.solicitudForm.invalid).toBe(true);
    expect(authService.solicitarRecuperacion).not.toHaveBeenCalled();

    component.solicitudForm.controls.email.setValue('caro@example.com');
    component.solicitar();
    expect(authService.solicitarRecuperacion).toHaveBeenCalledWith('caro@example.com');
    expect(component.mensaje).toBe('Se ha enviado un correo de recuperación.');
    expect(component.completado).toBe(true);
    fixture.detectChanges();
    const returnLink = fixture.nativeElement.querySelector('a[routerLink="/foro"]');
    expect(returnLink.textContent).toContain('Volver a la página principal');
  });

  it('shows immediate loading feedback while the request is pending', () => {
    const pending = new Subject<{ exito: boolean; mensaje: string }>();
    authService.solicitarRecuperacion.mockReturnValue(pending);
    component.solicitudForm.controls.email.setValue('caro@example.com');
    component.solicitar();
    fixture.detectChanges();

    expect(component.cargando).toBe(true);
    expect(fixture.nativeElement.querySelector('[role="status"]').textContent)
      .toContain('Procesando solicitud');
    expect(fixture.nativeElement.querySelector('button[type="submit"]').disabled).toBe(true);
  });

  it('shows an error when the email is not registered', () => {
    authService.solicitarRecuperacion.mockReturnValue(
      throwError(() => new Error('El correo ingresado no está registrado.'))
    );
    component.solicitudForm.controls.email.setValue('caro@example.com');
    component.solicitar();
    expect(component.esError).toBe(true);
    expect(component.mensaje).toBe('El correo ingresado no está registrado.');
    expect(component.completado).toBe(false);
    fixture.detectChanges();
    const alert = fixture.nativeElement.querySelector('[role="alert"]');
    expect(alert.textContent).toContain('El correo ingresado no está registrado.');
  });
});
