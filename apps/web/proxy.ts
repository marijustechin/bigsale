import { NextResponse, type NextRequest } from 'next/server';

const SESSION_COOKIE_NAMES = ['bigsale_session', '__Host-bigsale_session'];

/**
 * Cheap navigation gate: redirects unauthenticated users before rendering the
 * admin shell. The real session validation happens in the protected layout
 * against the API. The matcher deliberately excludes `/api/*` so uploads are
 * not buffered by the proxy (Next caps proxied request bodies at 10 MB).
 */
export function proxy(request: NextRequest): NextResponse {
  const { pathname, search } = request.nextUrl;

  if (pathname === '/admin/login' || pathname.startsWith('/admin/login/')) {
    return NextResponse.next();
  }

  const hasSessionCookie = SESSION_COOKIE_NAMES.some((name) => request.cookies.has(name));
  if (hasSessionCookie) {
    return NextResponse.next();
  }

  const loginUrl = new URL('/admin/login', request.url);
  loginUrl.searchParams.set('returnUrl', `${pathname}${search}`);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ['/admin/:path*'],
};
