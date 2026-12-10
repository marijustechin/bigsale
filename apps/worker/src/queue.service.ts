import { randomUUID } from 'node:crypto';
import {
  Inject,
  Injectable,
  Logger,
  type OnApplicationBootstrap,
  type OnApplicationShutdown,
} from '@nestjs/common';
import { PgBoss, type Job } from 'pg-boss';
import type { WorkerEnv } from '@bigsale/config';
import { WORKER_CONFIG } from './config';

const SMOKE_JOB = 'system.noop';

interface NoopJobData {
  requestId: string;
}

@Injectable()
export class QueueService implements OnApplicationBootstrap, OnApplicationShutdown {
  private readonly logger = new Logger(QueueService.name);
  private readonly boss: PgBoss;

  constructor(@Inject(WORKER_CONFIG) env: WorkerEnv) {
    this.boss = new PgBoss({
      connectionString: env.DATABASE_URL,
      schema: 'pgboss',
    });
  }

  async onApplicationBootstrap(): Promise<void> {
    this.boss.on('error', (error: Error) => {
      this.logger.error(`pg-boss error: ${error.message}`);
    });

    this.logger.log('Starting pg-boss (schema: pgboss)');
    await this.boss.start();
    this.logger.log('pg-boss connected');

    await this.boss.createQueue(SMOKE_JOB);
    await this.boss.work<NoopJobData>(SMOKE_JOB, async (jobs: Job<NoopJobData>[]) => {
      for (const job of jobs) {
        this.logger.log(`system.noop processed requestId=${job.data.requestId}`);
      }
    });

    const requestId = randomUUID();
    await this.boss.send(SMOKE_JOB, { requestId });
    this.logger.log(`system.noop queued requestId=${requestId}`);
  }

  async onApplicationShutdown(): Promise<void> {
    this.logger.log('Stopping pg-boss');
    await this.boss.stop({ graceful: true });
    this.logger.log('pg-boss stopped');
  }
}
