import {
  Inject,
  Injectable,
  Logger,
  type OnApplicationBootstrap,
  type OnApplicationShutdown,
} from '@nestjs/common';
import type { ApiEnv } from '@bigsale/config';
import { PgBoss } from 'pg-boss';
import { API_CONFIG } from '../config/api-config.module';
import {
  EXPERIMENT_QUEUE,
  MEDIA_QUEUE,
  type ExperimentJobData,
  type MediaJobData,
} from './queue.constants';

/** Queue surface used by feature modules; tests provide their own implementation. */
export interface AppQueue {
  sendMediaProcess(itemId: string, requestId: string): Promise<void>;
  sendExperimentRun(runId: string, requestId: string): Promise<void>;
}

@Injectable()
export class QueueService implements AppQueue, OnApplicationBootstrap, OnApplicationShutdown {
  private readonly logger = new Logger(QueueService.name);
  private readonly boss: PgBoss;
  private started = false;

  constructor(@Inject(API_CONFIG) env: ApiEnv) {
    this.boss = new PgBoss({
      connectionString: env.DATABASE_URL,
      schema: 'pgboss',
    });
  }

  async onApplicationBootstrap(): Promise<void> {
    this.boss.on('error', (error: Error) => {
      this.logger.error(`pg-boss error: ${error.message}`);
    });

    await this.boss.start();
    await this.boss.createQueue(MEDIA_QUEUE, {
      retryLimit: 2,
      retryDelay: 30,
      retryBackoff: true,
    });
    // The lab run is idempotent and cheap for the mock adapter; a failed run
    // keeps its `failed` row and a new attempt is started explicitly.
    await this.boss.createQueue(EXPERIMENT_QUEUE, {
      retryLimit: 0,
    });
    this.started = true;
    this.logger.log(`pg-boss ready, queues=${MEDIA_QUEUE},${EXPERIMENT_QUEUE}`);
  }

  async sendExperimentRun(runId: string, requestId: string): Promise<void> {
    if (!this.started) {
      throw new Error('Experiment queue is not started');
    }
    const data: ExperimentJobData = { runId, requestId };
    const jobId = await this.boss.send(EXPERIMENT_QUEUE, data, { retryLimit: 0 });
    if (!jobId) {
      throw new Error('Experiment job was not enqueued');
    }
    this.logger.log(`experiment.run queued runId=${runId} requestId=${requestId} jobId=${jobId}`);
  }

  async sendMediaProcess(itemId: string, requestId: string): Promise<void> {
    if (!this.started) {
      throw new Error('Media queue is not started');
    }
    const data: MediaJobData = { itemId, requestId };
    const jobId = await this.boss.send(MEDIA_QUEUE, data, {
      retryLimit: 2,
      retryDelay: 30,
      retryBackoff: true,
    });
    if (!jobId) {
      throw new Error('Media job was not enqueued');
    }
    this.logger.log(`media.process queued itemId=${itemId} requestId=${requestId} jobId=${jobId}`);
  }

  async onApplicationShutdown(): Promise<void> {
    if (!this.started) {
      return;
    }
    await this.boss.stop({ graceful: true });
    this.started = false;
    this.logger.log('pg-boss stopped');
  }
}
