import { Inject, Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '@bigsale/db';
import type { WorkerEnv } from '@bigsale/config';
import {
  OPENAI_PROMPT_VERSION,
  buildExperimentInputSnapshot,
} from '@bigsale/contracts';
import { WORKER_CONFIG } from '../config';
import { PrismaService } from '../prisma.service';
import { ExperimentProcessorService } from './experiment-processor.service';

/**
 * BS-006: after photos are ready, the employee should not have to open the lab.
 * When real AI is enabled, the worker creates the mode-C run itself and starts
 * it. If any step fails, the media job still finishes and the run/error stays
 * visible in history; one item never blocks another.
 */
@Injectable()
export class AutoIntakeService {
  private readonly logger = new Logger(AutoIntakeService.name);

  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(WORKER_CONFIG) private readonly env: WorkerEnv,
    @Inject(ExperimentProcessorService)
    private readonly experiments: ExperimentProcessorService,
  ) {}

  async maybeProcess(itemId: string, requestId: string): Promise<void> {
    if (!this.env.AI_ENABLED) {
      return;
    }

    const item = await this.prisma.intakeItem.findUnique({
      where: { id: itemId },
      select: {
        id: true,
        createdBy: true,
        status: true,
        barcode: true,
        condition: true,
        physicalCheck: true,
        costCents: true,
        experiment: { select: { id: true } },
        photos: {
          where: { status: 'ready' },
          orderBy: { sortOrder: 'asc' },
          select: { id: true, sortOrder: true },
        },
      },
    });
    if (!item) {
      return;
    }
    if (item.experiment) {
      // A manually started lab item owns its runs; do not double-spend.
      return;
    }
    if (item.status !== 'ready' || item.photos.length === 0) {
      return;
    }

    try {
      const experiment = await this.prisma.experimentItem.create({
        data: {
          intakeItemId: item.id,
          category: 'Automatinis apdorojimas',
          titleHint: null,
          createdBy: item.createdBy,
        },
        select: { id: true },
      });

      const snapshot = buildExperimentInputSnapshot({
        mode: 'C',
        promptVersion: OPENAI_PROMPT_VERSION,
        photos: item.photos,
        intake: {
          barcode: item.barcode,
          condition: item.condition,
          physicalCheck: item.physicalCheck,
          costCents: item.costCents,
        },
      });

      const run = await this.prisma.experimentRun.create({
        data: {
          expItemId: experiment.id,
          mode: 'C',
          attempt: 1,
          status: 'queued',
          provider: 'openai',
          modelId: this.env.LLM_MODEL,
          promptVersion: OPENAI_PROMPT_VERSION,
          parameters: {},
          inputSnapshot: snapshot as unknown as Prisma.InputJsonValue,
        },
        select: { id: true },
      });

      await this.prisma.auditLog
        .create({
          data: {
            action: 'lab.run_auto_started',
            entityType: 'experiment_run',
            entityId: run.id,
            requestId,
            metadata: {
              intakeItemId: item.id,
              expItemId: experiment.id,
              mode: 'C',
              promptVersion: OPENAI_PROMPT_VERSION,
            },
          },
        })
        .catch(() => undefined);

      this.logger.log(
        `auto intake started itemId=${item.id} runId=${run.id} requestId=${requestId}`,
      );
      await this.experiments.processRun(run.id, requestId);
    } catch (error: unknown) {
      this.logger.error(
        `auto intake failed itemId=${item.id} requestId=${requestId}: ${
          error instanceof Error ? error.message : 'unknown error'
        }`,
      );
    }
  }
}
