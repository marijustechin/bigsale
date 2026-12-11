import { Inject, Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '@bigsale/db';
import { AiRunOutputSchema, ExperimentInputSnapshotSchema } from '@bigsale/contracts';
import { PrismaService } from '../prisma.service';
import { AI_ADAPTER, type AiAdapter } from './ai-adapter';

const MAX_ERROR_LENGTH = 500;

function errorMessage(error: unknown): string {
  return (error instanceof Error ? error.message : String(error)).slice(0, MAX_ERROR_LENGTH);
}

interface ZodIssueLike {
  path: PropertyKey[];
  message: string;
}

/** Short, UI-readable reason instead of the whole Zod issue tree. */
function describeIssues(error: { issues: ZodIssueLike[] }): string {
  const first = error.issues[0];
  if (!first) {
    return 'invalid input';
  }
  return `${first.path.map(String).join('.') || 'input'}: ${first.message}`;
}

/**
 * Runs one experiment through the configured adapter and stores the validated
 * result. Idempotent: an already `succeeded` run is left untouched, so a
 * duplicated job cannot overwrite history.
 */
@Injectable()
export class ExperimentProcessorService {
  private readonly logger = new Logger(ExperimentProcessorService.name);

  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AI_ADAPTER) private readonly adapter: AiAdapter,
  ) {}

  async processRun(runId: string, requestId: string): Promise<void> {
    const run = await this.prisma.experimentRun.findUnique({
      where: { id: runId },
      select: {
        id: true,
        expItemId: true,
        mode: true,
        status: true,
        promptVersion: true,
        inputSnapshot: true,
      },
    });
    if (!run) {
      this.logger.warn(`experiment.run run not found runId=${runId} requestId=${requestId}`);
      return;
    }
    if (run.status === 'succeeded') {
      this.logger.log(`experiment.run already succeeded runId=${runId} requestId=${requestId}`);
      return;
    }

    const startedAt = new Date();
    await this.prisma.experimentRun.update({
      where: { id: run.id },
      data: { status: 'running', startedAt },
    });

    try {
      const snapshot = ExperimentInputSnapshotSchema.safeParse(run.inputSnapshot);
      if (!snapshot.success) {
        throw new Error(`INVALID_RUN_INPUT ${describeIssues(snapshot.error)}`);
      }
      const output = await this.adapter.run({
        runId: run.id,
        expItemId: run.expItemId,
        mode: run.mode,
        promptVersion: run.promptVersion,
        snapshot: snapshot.data,
      });
      const validated = AiRunOutputSchema.safeParse(output);
      if (!validated.success) {
        throw new Error(`INVALID_ADAPTER_OUTPUT ${describeIssues(validated.error)}`);
      }
      const finishedAt = new Date();

      await this.prisma.experimentRun.update({
        where: { id: run.id },
        data: {
          status: 'succeeded',
          output: validated.data as unknown as Prisma.InputJsonValue,
          error: null,
          finishedAt,
          durationMs: Math.max(0, finishedAt.getTime() - startedAt.getTime()),
          inputTokens: 0,
          outputTokens: 0,
          reasoningTokens: 0,
          searchCalls: 0,
          costMicroUsd: 0,
        },
      });

      await this.audit('lab.run_completed', run.id, requestId, {
        expItemId: run.expItemId,
        mode: run.mode,
        provider: this.adapter.provider,
      });
      this.logger.log(
        `experiment.run done runId=${run.id} mode=${run.mode} requestId=${requestId}`,
      );
    } catch (error: unknown) {
      const message = errorMessage(error);
      await this.prisma.experimentRun.update({
        where: { id: run.id },
        data: {
          status: 'failed',
          error: message,
          finishedAt: new Date(),
          durationMs: Math.max(0, Date.now() - startedAt.getTime()),
        },
      });
      await this.audit('lab.run_failed', run.id, requestId, {
        expItemId: run.expItemId,
        mode: run.mode,
      });
      this.logger.error(
        `experiment.run failed runId=${run.id} requestId=${requestId}: ${message}`,
      );
    }
  }

  private async audit(
    action: string,
    runId: string,
    requestId: string,
    metadata: Record<string, unknown>,
  ): Promise<void> {
    try {
      await this.prisma.auditLog.create({
        data: {
          action,
          entityType: 'experiment_run',
          entityId: runId,
          requestId,
          metadata: metadata as Prisma.InputJsonValue,
        },
      });
    } catch (error: unknown) {
      this.logger.warn(
        `experiment.run audit failed runId=${runId}: ${
          error instanceof Error ? error.message : 'unknown error'
        }`,
      );
    }
  }
}
