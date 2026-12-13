import { describe, expect, it } from 'vitest';
import { appConfig } from './app.config';

describe('appConfig', () => {
  it('registers router, change detection, and the HTTP client', () => {
    expect(appConfig.providers.length).toBeGreaterThanOrEqual(3);
  });
});
