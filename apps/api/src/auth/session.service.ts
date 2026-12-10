import { Inject, Injectable } from '@nestjs/common';
import type { ApiEnv } from '@bigsale/config';
import {
  SESSION_ABSOLUTE_TIMEOUT_MS,
  SESSION_IDLE_TIMEOUT_MS,
  generateSessionToken,
  hashClientFingerprint,
  hashSessionToken,
  signSessionToken,
  verifySessionCookie,
} from '@bigsale/security';
import { PrismaService } from '../database/prisma.service';
import { API_CONFIG } from '../config/api-config.module';
import type { AdminPrincipal } from './auth.types';

export interface CreatedSession {
  cookieValue: string;
  expiresAt: Date;
}

@Injectable()
export class SessionService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(API_CONFIG) private readonly config: ApiEnv,
  ) {}

  async createSession(userId: string, ip: string, userAgent: string): Promise<CreatedSession> {
    const now = new Date();
    const token = generateSessionToken();
    const expiresAt = new Date(now.getTime() + SESSION_ABSOLUTE_TIMEOUT_MS);

    await this.prisma.adminSession.deleteMany({
      where: { userId, expiresAt: { lte: now } },
    });

    await this.prisma.adminSession.create({
      data: {
        userId,
        tokenHash: hashSessionToken(token),
        lastSeenAt: now,
        expiresAt,
        ipHash: hashClientFingerprint(ip, this.config.SESSION_SECRET),
        userAgentHash: hashClientFingerprint(userAgent, this.config.SESSION_SECRET),
      },
    });

    return {
      cookieValue: signSessionToken(token, this.config.SESSION_SECRET),
      expiresAt,
    };
  }

  /**
   * Validates the signed cookie against the database and the 8 h idle /
   * 12 h absolute policy. Also refreshes `last_seen_at` on every valid request.
   */
  async validateSession(cookieValue: string): Promise<AdminPrincipal | null> {
    const token = verifySessionCookie(cookieValue, this.config.SESSION_SECRET);
    if (!token) {
      return null;
    }

    const session = await this.prisma.adminSession.findUnique({
      where: { tokenHash: hashSessionToken(token) },
      include: { user: true },
    });
    if (!session) {
      return null;
    }

    const now = new Date();
    const idleExpired = now.getTime() - session.lastSeenAt.getTime() > SESSION_IDLE_TIMEOUT_MS;
    const absoluteExpired = session.expiresAt.getTime() <= now.getTime();
    if (idleExpired || absoluteExpired) {
      await this.prisma.adminSession.delete({ where: { id: session.id } }).catch(() => undefined);
      return null;
    }

    await this.prisma.adminSession.update({
      where: { id: session.id },
      data: { lastSeenAt: now },
    });

    return {
      userId: session.userId,
      email: session.user.email,
      sessionId: session.id,
    };
  }

  async destroySession(sessionId: string): Promise<void> {
    await this.prisma.adminSession.delete({ where: { id: sessionId } }).catch(() => undefined);
  }
}
