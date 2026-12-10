import type { FastifyRequest } from 'fastify';

export function readCookie(cookieHeader: string | undefined, name: string): string | null {
  if (!cookieHeader) {
    return null;
  }
  for (const part of cookieHeader.split(';')) {
    const separator = part.indexOf('=');
    if (separator < 0) {
      continue;
    }
    const key = part.slice(0, separator).trim();
    if (key === name) {
      return decodeURIComponent(part.slice(separator + 1).trim());
    }
  }
  return null;
}

export function getClientIp(request: FastifyRequest): string {
  return request.ip || 'unknown';
}

export function getUserAgent(request: FastifyRequest): string {
  const value = request.headers['user-agent'];
  if (typeof value === 'string' && value.length > 0) {
    return value.slice(0, 512);
  }
  return 'unknown';
}

export function getHeader(request: FastifyRequest, name: string): string | null {
  const value = request.headers[name];
  if (typeof value === 'string' && value.length > 0) {
    return value;
  }
  return null;
}
