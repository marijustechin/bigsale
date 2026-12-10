import { randomUUID } from 'node:crypto';
import { loadWebEnv } from '@bigsale/config';
import type { NextRequest } from 'next/server';

const FORWARD_REQUEST_HEADERS = [
  'accept',
  'content-type',
  'content-length',
  'cookie',
  'origin',
  'sec-fetch-site',
  'x-request-id',
  'idempotency-key',
] as const;

const FORWARD_RESPONSE_HEADERS = [
  'content-type',
  'content-length',
  'etag',
  'cache-control',
  'retry-after',
  'vary',
] as const;

type RouteContext = { params: Promise<{ path: string[] }> };

function errorResponse(
  status: number,
  code: string,
  message: string,
  requestId: string,
): Response {
  return Response.json(
    { error: { code, message, requestId } },
    {
      status,
      headers: {
        'cache-control': 'no-store',
        'x-request-id': requestId,
      },
    },
  );
}

function isSafePathSegment(segment: string | undefined): segment is string {
  return (
    typeof segment === 'string' &&
    segment.length > 0 &&
    segment.length <= 128 &&
    segment !== '.' &&
    segment !== '..' &&
    !segment.includes('/') &&
    !segment.includes('\\')
  );
}

async function forward(
  request: NextRequest,
  context: RouteContext,
  method: 'GET' | 'POST' | 'DELETE' | 'PATCH' | 'PUT',
): Promise<Response> {
  const requestId = request.headers.get('x-request-id') ?? randomUUID();
  const { path } = await context.params;

  if (!Array.isArray(path) || path.length === 0 || !path.every(isSafePathSegment)) {
    return errorResponse(400, 'VALIDATION_ERROR', 'Neteisingas API kelias.', requestId);
  }

  const baseUrl = loadWebEnv().API_URL.replace(/\/+$/, '');
  const upstreamUrl = new URL(`${baseUrl}/api/${path.map(encodeURIComponent).join('/')}`);
  upstreamUrl.search = request.nextUrl.search;

  const headers = new Headers();
  for (const name of FORWARD_REQUEST_HEADERS) {
    const value = request.headers.get(name);
    if (value !== null) {
      headers.set(name, value);
    }
  }
  headers.set('x-request-id', requestId);

  const init: RequestInit & { duplex?: 'half' } = {
    method,
    headers,
    redirect: 'manual',
    cache: 'no-store',
  };
  if (method !== 'GET' && request.body) {
    init.body = request.body;
    init.duplex = 'half';
  }

  let upstream: Response;
  try {
    upstream = await fetch(upstreamUrl, init);
  } catch {
    return errorResponse(502, 'PROXY_ERROR', 'API nepasiekiamas.', requestId);
  }

  const responseHeaders = new Headers();
  for (const name of FORWARD_RESPONSE_HEADERS) {
    const value = upstream.headers.get(name);
    if (value !== null) {
      responseHeaders.set(name, value);
    }
  }

  for (const cookie of upstream.headers.getSetCookie()) {
    responseHeaders.append('set-cookie', cookie);
  }

  if (!responseHeaders.has('cache-control')) {
    responseHeaders.set('cache-control', 'no-store');
  }
  responseHeaders.set('x-request-id', upstream.headers.get('x-request-id') ?? requestId);

  return new Response(upstream.body, {
    status: upstream.status,
    headers: responseHeaders,
  });
}

export async function GET(request: NextRequest, context: RouteContext): Promise<Response> {
  return forward(request, context, 'GET');
}

export async function POST(request: NextRequest, context: RouteContext): Promise<Response> {
  return forward(request, context, 'POST');
}

export async function DELETE(request: NextRequest, context: RouteContext): Promise<Response> {
  return forward(request, context, 'DELETE');
}

export async function PATCH(request: NextRequest, context: RouteContext): Promise<Response> {
  return forward(request, context, 'PATCH');
}

export async function PUT(request: NextRequest, context: RouteContext): Promise<Response> {
  return forward(request, context, 'PUT');
}
