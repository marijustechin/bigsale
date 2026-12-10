import { Inject, Injectable, type CanActivate, type ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { FastifyRequest } from 'fastify';
import type { ApiEnv } from '@bigsale/config';
import { apiErrors } from '../common/api-error';
import { IS_PUBLIC_KEY } from '../common/public.decorator';
import { readCookie } from '../common/request.util';
import { API_CONFIG } from '../config/api-config.module';
import { sessionCookieName } from './session-cookie';
import { SessionService } from './session.service';

@Injectable()
export class AdminAuthGuard implements CanActivate {
  constructor(
    @Inject(Reflector) private readonly reflector: Reflector,
    @Inject(SessionService) private readonly sessions: SessionService,
    @Inject(API_CONFIG) private readonly config: ApiEnv,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<FastifyRequest>();
    const cookieHeader = request.headers.cookie;
    const cookieValue = readCookie(
      typeof cookieHeader === 'string' ? cookieHeader : undefined,
      sessionCookieName(this.config.APP_ENV),
    );
    if (!cookieValue) {
      throw apiErrors.unauthorized();
    }

    const principal = await this.sessions.validateSession(cookieValue);
    if (!principal) {
      throw apiErrors.unauthorized();
    }

    request.admin = principal;
    return true;
  }
}
