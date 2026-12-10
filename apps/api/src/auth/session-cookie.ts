import type { ApiEnv } from '@bigsale/config';
import { SESSION_ABSOLUTE_TIMEOUT_MS } from '@bigsale/security';

const COOKIE_BASE_NAME = 'bigsale_session';

/** `__Host-` requires Secure + Path=/ and is only valid over HTTPS (production). */
export function sessionCookieName(appEnv: ApiEnv['APP_ENV']): string {
  return appEnv === 'production' ? `__Host-${COOKIE_BASE_NAME}` : COOKIE_BASE_NAME;
}

export function serializeSessionCookie(
  env: ApiEnv,
  cookieValue: string,
  now: Date = new Date(),
): string {
  const maxAgeSeconds = Math.floor(SESSION_ABSOLUTE_TIMEOUT_MS / 1000);
  const expires = new Date(now.getTime() + SESSION_ABSOLUTE_TIMEOUT_MS).toUTCString();
  const attributes = [
    `${sessionCookieName(env.APP_ENV)}=${encodeURIComponent(cookieValue)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAgeSeconds}`,
    `Expires=${expires}`,
  ];
  if (env.APP_ENV === 'production') {
    attributes.push('Secure');
  }
  return attributes.join('; ');
}

export function serializeClearedSessionCookie(env: ApiEnv): string {
  const attributes = [
    `${sessionCookieName(env.APP_ENV)}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=0',
    'Expires=Thu, 01 Jan 1970 00:00:00 GMT',
  ];
  if (env.APP_ENV === 'production') {
    attributes.push('Secure');
  }
  return attributes.join('; ');
}
