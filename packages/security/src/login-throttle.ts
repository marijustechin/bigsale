/**
 * Environment-proportional security.
 *
 * Creating, testing and demonstrating the system must never be blocked by
 * production hardening: development and test runtimes do not throttle logins
 * at all. Pilot and production keep a per-account throttle (never a global one),
 * and come with the rest of the base protections (Argon2id, DB sessions, CSRF).
 */
export interface LoginThrottleEnvironment {
  NODE_ENV: 'development' | 'test' | 'production';
  APP_ENV: 'development' | 'production';
}

export function isLoginThrottleEnabled(env: LoginThrottleEnvironment): boolean {
  return env.NODE_ENV !== 'test' && env.APP_ENV !== 'development';
}
