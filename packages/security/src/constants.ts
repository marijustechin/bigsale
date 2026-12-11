/** Admin security policy constants shared by the API and the seed tooling. */

export const PASSWORD_MIN_LENGTH = 12;

export const SESSION_TOKEN_BYTES = 32;

/** Idle timeout: a session is invalid after 8 hours without activity. */
export const SESSION_IDLE_TIMEOUT_MS = 8 * 60 * 60 * 1000;

/** Absolute timeout: a session is invalid 12 hours after login regardless of activity. */
export const SESSION_ABSOLUTE_TIMEOUT_MS = 12 * 60 * 60 * 1000;

/**
 * Login throttle window and threshold. The throttle is only active where
 * `isLoginThrottleEnabled()` says so (pilot/production) and always keys on the
 * account alone, so one account can never block everybody else.
 */
export const LOGIN_RATE_LIMIT_WINDOW_MS = 5 * 60 * 1000;

/** Maximum failed login attempts per account inside the window. */
export const LOGIN_RATE_LIMIT_MAX_ATTEMPTS = 10;

const WEAK_SECRETS = new Set([
  'secret',
  'password',
  'changeme',
  'change-me',
  'change_me',
  'dev-placeholder',
  'dev-placeholder-not-a-secret-change-before-bs-003-auth',
  'placeholder',
  'your-secret',
  'your_secret',
  'session-secret',
  'session_secret',
  'test-secret',
  'test_secret',
]);

const WEAK_SECRET_FRAGMENTS = ['change-me', 'changeme', 'dev-placeholder', 'your-secret'];

/** Rejects the well-known placeholder secrets that must never reach a real runtime. */
export function isPlaceholderSecret(value: string): boolean {
  const normalized = value.trim().toLowerCase();
  if (WEAK_SECRETS.has(normalized)) {
    return true;
  }
  return WEAK_SECRET_FRAGMENTS.some((fragment) => normalized.includes(fragment));
}

const WEAK_PASSWORDS = new Set([
  'password',
  'password123',
  'slaptazodis',
  'slaptažodis',
  'changeme',
  'change-me',
  'admin',
  'administrator',
  'qwertyuiop',
  '123456789012',
  'bigsale',
]);

/** Seed passwords below 12 characters or on the weak list are refused. */
export function isWeakPassword(value: string): boolean {
  if (value.length < PASSWORD_MIN_LENGTH) {
    return true;
  }
  return WEAK_PASSWORDS.has(value.trim().toLowerCase());
}
