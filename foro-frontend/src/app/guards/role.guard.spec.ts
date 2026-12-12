import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { AuthService } from '../services/auth.service';
import { roleGuard } from './role.guard';

describe('roleGuard', () => {
  function run(estaAutenticado: boolean, roles: string[], tieneRol: boolean) {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: { estaAutenticado: () => estaAutenticado, tieneRol: () => tieneRol }
        }
      ]
    });
    const route = new ActivatedRouteSnapshot();
    route.data = { roles };
    return TestBed.runInInjectionContext(() =>
      roleGuard(route, {} as RouterStateSnapshot)
    );
  }

  it('redirects an unauthenticated user to login', () => {
    expect(run(false, ['ADMIN'], false)).toEqual(TestBed.inject(Router).parseUrl('/login'));
  });

  it('allows a user with any configured role', () => {
    expect(run(true, ['ADMIN', 'MODERADOR'], true)).toBe(true);
  });

  it('redirects a user without a permitted role to the forum', () => {
    expect(run(true, ['ADMIN'], false)).toEqual(TestBed.inject(Router).parseUrl('/foro'));
  });

  it('allows any authenticated role when no role list is provided', () => {
    expect(run(true, [], false)).toBe(true);
  });
});
