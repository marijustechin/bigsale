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
import { MediaProcessorService } from './media/media-processor.service';
import { MEDIA_QUEUE, type MediaJobData } from './media/media.constants';
import { ExperimentProcessorService } from './experiment/experiment-processor.service';
import {
  EXPERIMENT_QUEUE,
  type ExperimentJobData,
} from './experiment/experiment.constants';

const SMOKE_JOB = 'system.noop';

interface NoopJobData {
  requestId: string;
}

@Injectable()
export class QueueService implements OnApplicationBootstrap, OnApplicationShutdown {
  private readonly logger = new Logger(QueueService.name);
  private readonly boss: PgBoss;

  constructor(
    @Inject(WORKER_CONFIG) env: WorkerEnv,
    @Inject(MediaProcessorService) private readonly media: MediaProcessorService,
    @Inject(ExperimentProcessorService) private readonly experiments: ExperimentProcessorService,
  ) {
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

    await this.boss.createQueue(MEDIA_QUEUE, {
      retryLimit: 2,
      retryDelay: 30,
      retryBackoff: true,
    });
    await this.boss.work<MediaJobData>(MEDIA_QUEUE, async (jobs: Job<MediaJobData>[]) => {
      for (const job of jobs) {
        this.logger.log(
          `media.process start itemId=${job.data.itemId} requestId=${job.data.requestId}`,
        );
        await this.media.processItem(job.data.itemId, job.data.requestId);
      }
    });

    // No automatic retries: a failed run stays in history and a new attempt is
    // started explicitly from the laboratory.
    await this.boss.createQueue(EXPERIMENT_QUEUE, { retryLimit: 0 });
    await this.boss.work<ExperimentJobData>(
      EXPERIMENT_QUEUE,
      async (jobs: Job<ExperimentJobData>[]) => {
        for (const job of jobs) {
          this.logger.log(
            `experiment.run start runId=${job.data.runId} requestId=${job.data.requestId}`,
          );
          await this.experiments.processRun(job.data.runId, job.data.requestId);
        }
      },
    );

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
