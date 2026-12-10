import { Inject, Injectable, Logger } from '@nestjs/common';
import type { ApiEnv } from '@bigsale/config';
import {
  HealthLiveResponseSchema,
  HealthResponseSchema,
  type HealthLiveResponse,
  type HealthResponse,
} from '@bigsale/contracts';
import { API_CONFIG } from '../../config/api-config.module';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class HealthService {
  private readonly logger = new Logger(HealthService.name);

  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(API_CONFIG) private readonly config: ApiEnv,
  ) {}

  async check(): Promise<HealthResponse> {
    let db: HealthResponse['db'] = 'ok';
    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch (error: unknown) {
      db = 'fail';
      this.logger.warn(
        `Database health check failed: ${error instanceof Error ? error.message : 'unknown error'}`,
      );
    }

    return HealthResponseSchema.parse({
      status: 'ok',
      db,
      version: this.config.APP_VERSION,
      timestamp: new Date().toISOString(),
    });
  }

  live(): HealthLiveResponse {
    return HealthLiveResponseSchema.parse({
      status: 'ok',
      version: this.config.APP_VERSION,
      timestamp: new Date().toISOString(),
    });
  }
}
