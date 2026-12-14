import { Inject, Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '@bigsale/db';
import type { WorkerEnv } from '@bigsale/config';
import { AiRunOutputSchema, ExperimentInputSnapshotSchema } from '@bigsale/contracts';
import { PrismaService } from '../prisma.service';
import { WORKER_CONFIG } from '../config';
import { CatalogPublisherService } from '../catalog/catalog-publisher.service';
import { AI_ADAPTER, AiProviderError, type AiAdapter, type AiRunUsage } from './ai-adapter';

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

function usageMetadata(usage: AiRunUsage): Record<string, number> {
  return {
    inputTokens: usage.inputTokens,
    cachedInputTokens: usage.cachedInputTokens,
    outputTokens: usage.outputTokens,
    reasoningTokens: usage.reasoningTokens,
    searchCalls: usage.searchCalls,
    costMicroUsd: usage.costMicroUsd,
  };
}

/**
 * Runs one experiment through the configured adapter and stores the validated
 * result. Idempotent: an already `succeeded` run is left untouched, so a
 * duplicated job cannot overwrite history or spend money twice.
 *
 * Money is controlled before the call, not audited after it: the worst-case
 * cost of the request is reserved in `exp_runs.cost_reserved_micro_usd` inside a
 * transaction serialised by an advisory lock, and the reservation is only made
 * when committed spend plus the reservation still fits the total and per-item
 * ceilings.
 */
@Injectable()
export class ExperimentProcessorService {
  private readonly logger = new Logger(ExperimentProcessorService.name);

  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AI_ADAPTER) private readonly adapter: AiAdapter,
    @Inject(WORKER_CONFIG) private readonly env: WorkerEnv,
    @Inject(CatalogPublisherService)
    private readonly catalogPublisher: CatalogPublisherService,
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
    if (run.status === 'running') {
      this.logger.warn(
        `experiment.run already running runId=${runId} requestId=${requestId} – skipped to avoid a second paid call`,
      );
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
      const aiMemory = await this.prisma.appMeta.findUnique({
        where: { key: 'ai_memory' },
        select: { value: true },
      });
      const input = {
        runId: run.id,
        expItemId: run.expItemId,
        mode: run.mode,
        promptVersion: run.promptVersion,
        snapshot: snapshot.data,
        aiMemory: aiMemory?.value ?? '',
      };

      const isMock = this.adapter.provider === 'mock';
      if (!isMock) {
        if (!this.env.AI_ENABLED) {
          throw new Error('AI_DISABLED');
        }
        if (!this.env.OPENAI_API_KEY) {
          throw new Error('AI_NOT_CONFIGURED');
        }
      }

      const reservedMicroUsd = isMock ? 0 : await this.adapter.estimateCostMicroUsd(input);
      if (!isMock) {
        await this.reserveBudget(run.id, run.expItemId, reservedMicroUsd);
      }

      const result = await this.adapter.run(input);
      const validated = AiRunOutputSchema.safeParse(result.output);
      if (!validated.success) {
        throw new AiProviderError(
          `INVALID_ADAPTER_OUTPUT ${describeIssues(validated.error)}`,
          result.usage,
        );
      }
      const finishedAt = new Date();
      const durationMs = Math.max(0, finishedAt.getTime() - startedAt.getTime());

      await this.prisma.experimentRun.update({
        where: { id: run.id },
        data: {
          status: 'succeeded',
          output: validated.data as unknown as Prisma.InputJsonValue,
          error: null,
          finishedAt,
          durationMs,
          provider: this.adapter.provider,
          modelId: this.adapter.modelId,
          promptVersion: this.adapter.promptVersion,
          parameters: this.adapter.requestParameters as Prisma.InputJsonValue,
          inputTokens: result.usage.inputTokens,
          outputTokens: result.usage.outputTokens,
          reasoningTokens: result.usage.reasoningTokens,
          searchCalls: result.usage.searchCalls,
          costMicroUsd: result.usage.costMicroUsd,
          costReservedMicroUsd: null,
        },
      });

      await this.audit('lab.run_completed', run.id, requestId, {
        expItemId: run.expItemId,
        mode: run.mode,
        provider: this.adapter.provider,
        modelId: this.adapter.modelId,
        durationMs,
        reservedMicroUsd,
        ...usageMetadata(result.usage),
      });
      this.logger.log(
        `experiment.run done runId=${run.id} mode=${run.mode} provider=${this.adapter.provider} costMicroUsd=${result.usage.costMicroUsd} requestId=${requestId}`,
      );

      // BS-006: a successful real run feeds the catalog. A catalog failure
      // must never turn a paid, successful run into `failed`.
      try {
        await this.catalogPublisher.publishFromRun(run.id, requestId);
      } catch (error: unknown) {
        this.logger.error(
          `catalog publish after run failed runId=${run.id} requestId=${requestId}: ${
            error instanceof Error ? error.message : 'unknown error'
          }`,
        );
      }
    } catch (error: unknown) {
      const message = errorMessage(error);
      const usage = error instanceof AiProviderError ? error.usage : null;
      const finishedAt = new Date();

      await this.prisma.experimentRun.update({
        where: { id: run.id },
        data: {
          status: 'failed',
          error: message,
          finishedAt,
          durationMs: Math.max(0, finishedAt.getTime() - startedAt.getTime()),
          // The reservation is always released; a paid-for call still records
          // its real cost, because the money was spent even though it failed.
          costReservedMicroUsd: null,
          ...(usage
            ? {
                inputTokens: usage.inputTokens,
                outputTokens: usage.outputTokens,
                reasoningTokens: usage.reasoningTokens,
                searchCalls: usage.searchCalls,
                costMicroUsd: usage.costMicroUsd,
              }
            : {}),
        },
      });
      await this.audit('lab.run_failed', run.id, requestId, {
        expItemId: run.expItemId,
        mode: run.mode,
        provider: this.adapter.provider,
        error: message,
        ...(usage ? usageMetadata(usage) : {}),
      });
      this.logger.error(
        `experiment.run failed runId=${run.id} requestId=${requestId}: ${message}`,
      );
    }
  }

  /**
   * Reserves the worst-case cost of one call. The advisory lock serialises the
   * read-and-write, so two workers can never both pass the same total budget.
   */
  private async reserveBudget(
    runId: string,
    expItemId: string,
    estimateMicroUsd: number,
  ): Promise<void> {
    const itemCeiling = this.env.AI_ITEM_BUDGET_MICRO_USD;
    const totalCeiling = this.env.AI_TOTAL_BUDGET_MICRO_USD;

    if (estimateMicroUsd > itemCeiling) {
      throw new Error(
        `ITEM_BUDGET_EXCEEDED estimateMicroUsd=${estimateMicroUsd} ceilingMicroUsd=${itemCeiling}`,
      );
    }

    await this.prisma.$transaction(async (tx) => {
      // One global advisory lock for the budget ledger: the read and the
      // reservation below are serialised across every worker process. The lock
      // is released when the transaction ends.
      await tx.$queryRaw`SELECT 1 AS locked FROM (SELECT pg_advisory_xact_lock(CAST(hashtext('bigsale.ai_budget') AS bigint))) AS budget_lock`;

      const total = await tx.experimentRun.aggregate({
        _sum: { costMicroUsd: true, costReservedMicroUsd: true },
      });
      const item = await tx.experimentRun.aggregate({
        where: { expItemId },
        _sum: { costMicroUsd: true, costReservedMicroUsd: true },
      });

      const committedTotal = (total._sum.costMicroUsd ?? 0) + (total._sum.costReservedMicroUsd ?? 0);
      const committedItem = (item._sum.costMicroUsd ?? 0) + (item._sum.costReservedMicroUsd ?? 0);

      if (committedTotal + estimateMicroUsd > totalCeiling) {
        throw new Error(
          `BUDGET_EXCEEDED committedMicroUsd=${committedTotal} estimateMicroUsd=${estimateMicroUsd} ceilingMicroUsd=${totalCeiling}`,
        );
      }
      if (committedItem + estimateMicroUsd > itemCeiling) {
        throw new Error(
          `ITEM_BUDGET_EXCEEDED committedMicroUsd=${committedItem} estimateMicroUsd=${estimateMicroUsd} ceilingMicroUsd=${itemCeiling}`,
        );
      }

      await tx.experimentRun.update({
        where: { id: runId },
        data: { costReservedMicroUsd: estimateMicroUsd },
      });
    });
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
