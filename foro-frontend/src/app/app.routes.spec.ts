import { describe, expect, it } from 'vitest';
import { routes } from './app.routes';
import { authGuard } from './guards/auth.guard';
import { roleGuard } from './guards/role.guard';

describe('routes', () => {
  it('protects profile and moderation routes and exposes public pages', () => {
    expect(routes.find(route => route.path === 'foro')?.canActivate).toBeUndefined();
    expect(routes.find(route => route.path === 'login')).toBeDefined();
    expect(routes.find(route => route.path === 'registro')).toBeDefined();
    expect(routes.find(route => route.path === 'perfil')?.canActivate).toContain(authGuard);
    expect(routes.find(route => route.path === 'moderacion')?.canActivate).toContain(roleGuard);
    expect(routes.find(route => route.path === 'moderacion')?.data?.['roles'])
      .toEqual(['ADMIN', 'MODERADOR']);
  });
});
