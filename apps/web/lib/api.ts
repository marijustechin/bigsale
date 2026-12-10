import { loadWebEnv } from '@bigsale/config';

export function apiUrl(): string {
  return loadWebEnv().API_URL.replace(/\/+$/, '');
}

/**
 * Server-side API call from a Server Component or Route Handler. The browser
 * never talks to the API directly; Next forwards the session cookie.
 */
export async function serverApiFetch(
  path: string,
  cookieHeader: string,
  init: RequestInit = {},
): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set('accept', 'application/json');
  if (cookieHeader) {
    headers.set('cookie', cookieHeader);
  }

  return fetch(`${apiUrl()}/api${path}`, {
    ...init,
    headers,
    cache: 'no-store',
    redirect: 'manual',
    signal: init.signal ?? AbortSignal.timeout(8000),
  });
}
