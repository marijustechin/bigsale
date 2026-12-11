import { describe, expect, it } from 'vitest';
import type { ApiEnv } from '@bigsale/config';
import {
  LOGIN_RATE_LIMIT_MAX_ATTEMPTS,
  LOGIN_RATE_LIMIT_WINDOW_MS,
} from '@bigsale/security';
import { LoginRateLimitService } from '../src/auth/login-rate-limit.service';

function createService(env: Pick<ApiEnv, 'NODE_ENV' | 'APP_ENV'>): LoginRateLimitService {
  return new LoginRateLimitService(env);
}

describe('login throttle – aplinkos politika', () => {
  it('development – visiškai išjungtas', () => {
    const service = createService({ NODE_ENV: 'development', APP_ENV: 'development' });
    expect(service.enabled).toBe(false);
    for (let attempt = 0; attempt < 50; attempt += 1) {
      expect(service.recordFailure('admin@bigsale.local', 1_000)).toBeNull();
    }
    expect(service.check('admin@bigsale.local', 1_000)).toBeNull();
  });

  it('test – visiškai išjungtas', () => {
    const service = createService({ NODE_ENV: 'test', APP_ENV: 'production' });
    expect(service.enabled).toBe(false);
    expect(service.recordFailure('admin@bigsale.local', 1_000)).toBeNull();
  });

  it('production / PILOT – įjungtas', () => {
    expect(createService({ NODE_ENV: 'production', APP_ENV: 'production' }).enabled).toBe(true);
  });
});

describe('login throttle – veikimas', () => {
  const now = 1_000_000;

  it('blokuoja tik tą paskyrą ir tik pasiekus ribą', () => {
    const service = createService({ NODE_ENV: 'production', APP_ENV: 'production' });

    for (let attempt = 1; attempt < LOGIN_RATE_LIMIT_MAX_ATTEMPTS; attempt += 1) {
      expect(service.recordFailure('marijus@bigsale.local', now)).toBeNull();
    }
    expect(service.check('marijus@bigsale.local', now)).toBeNull();

    const retryAfter = service.recordFailure('marijus@bigsale.local', now);
    expect(retryAfter).toBeGreaterThan(0);
    expect(service.check('marijus@bigsale.local', now)).toBe(retryAfter);

    // Kitam naudotojui blokavimas netaikomas: nėra globalaus bloko.
    expect(service.check('danas@bigsale.local', now)).toBeNull();
  });

  it('atblokuoja pasibaigus langui', () => {
    const service = createService({ NODE_ENV: 'production', APP_ENV: 'production' });
    for (let attempt = 0; attempt < LOGIN_RATE_LIMIT_MAX_ATTEMPTS; attempt += 1) {
      service.recordFailure('marijus@bigsale.local', now);
    }
    expect(service.check('marijus@bigsale.local', now)).not.toBeNull();
    expect(
      service.check('marijus@bigsale.local', now + LOGIN_RATE_LIMIT_WINDOW_MS + 1),
    ).toBeNull();
  });

  it('sėkmingas prisijungimas išvalo bandymus', () => {
    const service = createService({ NODE_ENV: 'production', APP_ENV: 'production' });
    for (let attempt = 0; attempt < LOGIN_RATE_LIMIT_MAX_ATTEMPTS; attempt += 1) {
      service.recordFailure('marijus@bigsale.local', now);
    }
    expect(service.check('marijus@bigsale.local', now)).not.toBeNull();

    service.clear('marijus@bigsale.local');
    expect(service.check('marijus@bigsale.local', now)).toBeNull();
  });
});
