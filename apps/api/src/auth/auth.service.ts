import { Inject, Injectable } from '@nestjs/common';
import type { ApiEnv } from '@bigsale/config';
import { hashPassword, verifyPassword } from '@bigsale/security';
import { API_CONFIG } from '../config/api-config.module';
import { AuditService } from '../audit/audit.service';
import { PrismaService } from '../database/prisma.service';
import { apiErrors } from '../common/api-error';
import type { AdminPrincipal } from './auth.types';
import { LoginRateLimitService } from './login-rate-limit.service';
import { SessionService, type CreatedSession } from './session.service';

export interface LoginContext {
  email: string;
  password: string;
  ip: string;
  userAgent: string;
  requestId: string;
}

export interface LoginResult extends CreatedSession {
  email: string;
}

@Injectable()
export class AuthService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(SessionService) private readonly sessions: SessionService,
    @Inject(LoginRateLimitService) private readonly rateLimit: LoginRateLimitService,
    @Inject(AuditService) private readonly audit: AuditService,
    @Inject(API_CONFIG) private readonly config: ApiEnv,
  ) {}

  async login(context: LoginContext): Promise<LoginResult> {
    // Per account, never per IP: behind the web proxy every user shares one IP,
    // and a shared key would turn one person's typos into a global block.
    const rateKey = context.email;

    const blockedFor = this.rateLimit.check(rateKey);
    if (blockedFor !== null) {
      throw apiErrors.rateLimited(blockedFor);
    }

    const admin = await this.prisma.adminUser.findUnique({ where: { email: context.email } });
    const passwordOk = admin ? await verifyPassword(admin.passwordHash, context.password) : false;

    if (!admin || !passwordOk) {
      const retryAfter = this.rateLimit.recordFailure(rateKey);
      await this.audit.log({
        actorId: null,
        action: 'auth.login_failed',
        entityType: 'admin_user',
        entityId: admin?.id ?? null,
        requestId: context.requestId,
        metadata: { reason: 'invalid_credentials' },
      });
      if (retryAfter !== null) {
        throw apiErrors.rateLimited(retryAfter);
      }
      throw apiErrors.invalidCredentials();
    }

    this.rateLimit.clear(rateKey);
    const session = await this.sessions.createSession(admin.id, context.ip, context.userAgent);
    await this.audit.log({
      actorId: admin.id,
      action: 'auth.login_success',
      entityType: 'admin_user',
      entityId: admin.id,
      requestId: context.requestId,
    });

    return { email: admin.email, ...session };
  }

  async logout(principal: AdminPrincipal, requestId: string): Promise<void> {
    await this.sessions.destroySession(principal.sessionId);
    await this.audit.log({
      actorId: principal.userId,
      action: 'auth.logout',
      entityType: 'admin_user',
      entityId: principal.userId,
      requestId,
    });
  }

  async changePassword(
    principal: AdminPrincipal,
    currentPassword: string,
    newPassword: string,
    requestId: string,
  ): Promise<{ changed: true; sessionsRevoked: number }> {
    const admin = await this.prisma.adminUser.findUnique({
      where: { id: principal.userId },
    });
    if (!admin) {
      throw apiErrors.unauthorized();
    }

    const currentPasswordOk = await verifyPassword(admin.passwordHash, currentPassword);
    if (!currentPasswordOk) {
      throw apiErrors.validation(
        { currentPassword: 'Neteisingas dabartinis slaptažodis.' },
        'Neteisingas dabartinis slaptažodis.',
      );
    }
    if (currentPassword === newPassword) {
      throw apiErrors.validation(
        { newPassword: 'Naujas slaptažodis turi skirtis nuo dabartinio.' },
        'Naujas slaptažodis turi skirtis nuo dabartinio.',
      );
    }

    const passwordHash = await hashPassword(newPassword);
    const sessionsRevoked = await this.prisma.$transaction(async (tx) => {
      await tx.adminUser.update({
        where: { id: admin.id },
        data: { passwordHash },
      });
      const result = await tx.adminSession.deleteMany({
        where: {
          userId: admin.id,
          id: { not: principal.sessionId },
        },
      });
      return result.count;
    });

    await this.audit.log({
      actorId: admin.id,
      action: 'auth.password_changed',
      entityType: 'admin_user',
      entityId: admin.id,
      requestId,
      metadata: { sessionsRevoked },
    });

    return { changed: true, sessionsRevoked };
  }

  getConfig(): ApiEnv {
    return this.config;
  }
}
