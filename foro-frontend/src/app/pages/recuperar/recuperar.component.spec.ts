import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { RecuperarComponent } from './recuperar.component';

describe('RecuperarComponent', () => {
  let fixture: ComponentFixture<RecuperarComponent>;
  let component: RecuperarComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RecuperarComponent],
      providers: [provideRouter([])]
    }).compileComponents();
    fixture = TestBed.createComponent(RecuperarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('requires a valid email address', () => {
    component.form.controls.email.setValue('not-an-email');
    component.onSubmit();
    expect(component.form.invalid).toBe(true);
    expect(component.mensaje).toBe('');
  });

  it('reports that password recovery is not available in the backend API', () => {
    component.form.controls.email.setValue('caro@example.com');
    component.onSubmit();
    expect(component.esError).toBe(true);
    expect(component.mensaje).toContain('todavía no está disponible');
  });
});
