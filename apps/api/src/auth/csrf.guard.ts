import { Inject, Injectable, type CanActivate, type ExecutionContext } from '@nestjs/common';
import type { ApiEnv } from '@bigsale/config';
import type { FastifyRequest } from 'fastify';
import { apiErrors } from '../common/api-error';
import { API_CONFIG } from '../config/api-config.module';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * CSRF protection for every mutation: the Origin header must be on the
 * allowlist, and an explicitly cross-site Sec-Fetch-Site is rejected.
 * SameSite=Lax on the session cookie is a second layer.
 */
@Injectable()
export class CsrfGuard implements CanActivate {
  constructor(@Inject(API_CONFIG) private readonly config: ApiEnv) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<FastifyRequest>();
    if (SAFE_METHODS.has(request.method)) {
      return true;
    }

    const originHeader = request.headers.origin;
    const origin = typeof originHeader === 'string' ? originHeader.replace(/\/+$/, '') : null;
    if (!origin || !this.config.ALLOWED_ORIGINS.includes(origin)) {
      throw apiErrors.csrfRejected();
    }

    const fetchSite = request.headers['sec-fetch-site'];
    if (typeof fetchSite === 'string' && fetchSite.toLowerCase() === 'cross-site') {
      throw apiErrors.csrfRejected();
    }

    return true;
  }
}
