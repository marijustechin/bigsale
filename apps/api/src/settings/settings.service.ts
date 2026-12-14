import { Inject, Injectable } from '@nestjs/common';
import type { AiMemory } from '@bigsale/contracts';
import { AuditService } from '../audit/audit.service';
import type { AdminPrincipal } from '../auth/auth.types';
import { PrismaService } from '../database/prisma.service';

const AI_MEMORY_KEY = 'ai_memory';

@Injectable()
export class SettingsService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AuditService) private readonly audit: AuditService,
  ) {}

  async getAiMemory(): Promise<AiMemory> {
    const row = await this.prisma.appMeta.findUnique({
      where: { key: AI_MEMORY_KEY },
      select: { value: true },
    });
    return { aiMemory: row?.value ?? '' };
  }

  async updateAiMemory(
    principal: AdminPrincipal,
    aiMemory: string,
    requestId: string,
  ): Promise<AiMemory> {
    await this.prisma.appMeta.upsert({
      where: { key: AI_MEMORY_KEY },
      create: { key: AI_MEMORY_KEY, value: aiMemory },
      update: { value: aiMemory },
    });
    await this.audit.log({
      actorId: principal.userId,
      action: 'settings.ai_memory_updated',
      entityType: 'app_meta',
      entityId: AI_MEMORY_KEY,
      requestId,
      metadata: { length: aiMemory.length },
    });
    return { aiMemory };
  }
}
