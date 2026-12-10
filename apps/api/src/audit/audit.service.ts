import { Inject, Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '@bigsale/db';
import { PrismaService } from '../database/prisma.service';

export interface AuditEntry {
  actorId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  requestId: string;
  metadata?: Record<string, unknown>;
}

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  /**
   * Audit writes never contain passwords, session tokens or raw IP/UA values.
   * A failed audit write must not break the business action, so it is logged
   * and swallowed.
   */
  async log(entry: AuditEntry): Promise<void> {
    try {
      await this.prisma.auditLog.create({
        data: {
          actorId: entry.actorId ?? null,
          action: entry.action,
          entityType: entry.entityType,
          entityId: entry.entityId ?? null,
          requestId: entry.requestId,
          metadata: (entry.metadata ?? {}) as Prisma.InputJsonValue,
        },
      });
    } catch (error: unknown) {
      this.logger.warn(
        `Audit write failed action=${entry.action} requestId=${entry.requestId}: ${
          error instanceof Error ? error.message : 'unknown error'
        }`,
      );
    }
  }
}
