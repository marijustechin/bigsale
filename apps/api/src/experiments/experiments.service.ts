import { Inject, Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '@bigsale/db';
import {
  EXPERIMENT_MOCK_MODEL_ID,
  EXPERIMENT_MOCK_PROVIDER,
  EXPERIMENT_PROMPT_VERSION,
  buildExperimentInputSnapshot,
  type CreateLabItemRequest,
  type Evaluation,
  type EvaluationInput,
  type ExperimentMode,
  type ExperimentItemStatus,
  type GroundTruth,
  type GroundTruthInput,
  type LabCandidatesResponse,
  type LabItemDetail,
  type LabItemsListResponse,
  type LabRunsResponse,
} from '@bigsale/contracts';
import { AuditService } from '../audit/audit.service';
import type { AdminPrincipal } from '../auth/auth.types';
import { apiErrors } from '../common/api-error';
import { PrismaService } from '../database/prisma.service';
import { QueueService, type AppQueue } from '../queue/queue.service';
import {
  LAB_ITEM_DETAIL_INCLUDE,
  LAB_ITEM_LIST_INCLUDE,
  toEvaluation,
  toGroundTruth,
  toLabItemDetail,
  toLabItemSummary,
  toLabRun,
  type LabItemDetailRow,
} from './experiments.mappers';

/** `parameters` recorded for the mock adapter. BS-005 adds the real model settings. */
const MOCK_PARAMETERS = { temperature: 0 } satisfies Prisma.InputJsonValue;

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: unknown }).code === 'P2002'
  );
}

@Injectable()
export class ExperimentsService {
  private readonly logger = new Logger(ExperimentsService.name);

  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(QueueService) private readonly queue: AppQueue,
    @Inject(AuditService) private readonly audit: AuditService,
  ) {}

  async list(
    actor: AdminPrincipal,
    query: { status?: ExperimentItemStatus; limit: number },
  ): Promise<LabItemsListResponse> {
    const rows = await this.prisma.experimentItem.findMany({
      where: { createdBy: actor.userId },
      orderBy: { createdAt: 'desc' },
      take: query.limit,
      include: LAB_ITEM_LIST_INCLUDE,
    });
    const items = rows.map((row) => toLabItemSummary(row, row.intakeItem._count.photos));
    return {
      items: query.status ? items.filter((item) => item.status === query.status) : items,
    };
  }

  /** `ready` intake items that do not have an experiment yet. */
  async candidates(actor: AdminPrincipal): Promise<LabCandidatesResponse> {
    const items = await this.prisma.intakeItem.findMany({
      where: {
        createdBy: actor.userId,
        status: 'ready',
        experiment: { is: null },
        photos: { some: { status: 'ready' } },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: { _count: { select: { photos: true } } },
    });
    return {
      items: items.map((item) => ({
        intakeItemId: item.id,
        barcode: item.barcode,
        condition: item.condition,
        photoCount: item._count.photos,
        createdAt: item.createdAt.toISOString(),
      })),
    };
  }

  async create(
    actor: AdminPrincipal,
    input: CreateLabItemRequest,
    requestId: string,
  ): Promise<LabItemDetail> {
    const intake = await this.prisma.intakeItem.findFirst({
      where: { id: input.intakeItemId, createdBy: actor.userId },
      include: { photos: { select: { status: true } }, experiment: { select: { id: true } } },
    });
    if (!intake) {
      throw apiErrors.notFound();
    }
    if (intake.experiment) {
      throw apiErrors.experimentItemExists();
    }
    const ready =
      intake.status === 'ready' &&
      intake.photos.length > 0 &&
      intake.photos.every((photo) => photo.status === 'ready');
    if (!ready) {
      throw apiErrors.intakeItemNotReady();
    }

    let createdId: string;
    try {
      const created = await this.prisma.experimentItem.create({
        data: {
          intakeItemId: intake.id,
          category: (input.category ?? '').trim(),
          titleHint: input.titleHint ?? null,
          createdBy: actor.userId,
        },
        select: { id: true },
      });
      createdId = created.id;
    } catch (error: unknown) {
      if (isUniqueViolation(error)) {
        throw apiErrors.experimentItemExists();
      }
      throw error;
    }

    await this.audit.log({
      actorId: actor.userId,
      action: 'lab.item_created',
      entityType: 'experiment_item',
      entityId: createdId,
      requestId,
      metadata: { intakeItemId: intake.id, category: input.category ?? '' },
    });

    const row = await this.requireDetail(actor.userId, createdId);
    return toLabItemDetail(row);
  }

  async get(actor: AdminPrincipal, id: string): Promise<LabItemDetail> {
    return toLabItemDetail(await this.requireDetail(actor.userId, id));
  }

  async upsertGroundTruth(
    actor: AdminPrincipal,
    id: string,
    input: GroundTruthInput,
  ): Promise<GroundTruth> {
    const item = await this.prisma.experimentItem.findFirst({
      where: { id, createdBy: actor.userId },
      include: { groundTruth: { select: { lockedAt: true } } },
    });
    if (!item) {
      throw apiErrors.notFound();
    }
    if (item.groundTruth?.lockedAt) {
      throw apiErrors.groundTruthAlreadyLocked();
    }

    const data = {
      model: input.model,
      manufacturer: input.manufacturer,
      attributes: input.attributes as Prisma.InputJsonValue,
      condition: input.condition,
      defects: input.defects,
      included: input.included,
      marketPriceCents: input.marketPriceCents,
      priceSources: input.priceSources as unknown as Prisma.InputJsonValue,
      safetyFlags: input.safetyFlags as unknown as Prisma.InputJsonValue,
      evaluator: input.evaluator,
    };

    const saved = await this.prisma.experimentGroundTruth.upsert({
      where: { expItemId: id },
      create: { expItemId: id, ...data, recordedAt: new Date() },
      update: data,
    });
    return toGroundTruth(saved) as GroundTruth;
  }

  async lockGroundTruth(
    actor: AdminPrincipal,
    id: string,
    requestId: string,
  ): Promise<GroundTruth> {
    const item = await this.prisma.experimentItem.findFirst({
      where: { id, createdBy: actor.userId },
      include: { groundTruth: { select: { id: true, lockedAt: true } } },
    });
    if (!item) {
      throw apiErrors.notFound();
    }
    if (!item.groundTruth) {
      throw apiErrors.validation({ groundTruth: 'Pirmiausia užfiksuokite etaloną.' });
    }
    if (item.groundTruth.lockedAt) {
      throw apiErrors.groundTruthAlreadyLocked();
    }

    const locked = await this.prisma.experimentGroundTruth.update({
      where: { id: item.groundTruth.id },
      data: { lockedAt: new Date() },
    });

    await this.audit.log({
      actorId: actor.userId,
      action: 'lab.ground_truth_locked',
      entityType: 'experiment_item',
      entityId: id,
      requestId,
    });

    return toGroundTruth(locked) as GroundTruth;
  }

  async startRuns(
    actor: AdminPrincipal,
    id: string,
    modes: ExperimentMode[],
    requestId: string,
  ): Promise<LabRunsResponse> {
    const item = await this.requireDetail(actor.userId, id);
    if (!item.groundTruth?.lockedAt) {
      throw apiErrors.groundTruthNotLocked();
    }

    const photos = item.intakeItem.photos
      .filter((photo) => photo.status === 'ready')
      .map((photo) => ({ id: photo.id, sortOrder: photo.sortOrder }));
    if (photos.length === 0) {
      throw apiErrors.intakeItemNotReady();
    }

    const runIds: string[] = [];
    for (const mode of modes) {
      const snapshot = buildExperimentInputSnapshot({
        mode,
        promptVersion: EXPERIMENT_PROMPT_VERSION,
        photos,
        intake: {
          barcode: item.intakeItem.barcode,
          condition: item.intakeItem.condition,
          physicalCheck: item.intakeItem.physicalCheck,
          costCents: item.intakeItem.costCents,
        },
      });

      const run = await this.createRun(item.id, mode, snapshot);
      runIds.push(run.id);

      await this.audit.log({
        actorId: actor.userId,
        action: 'lab.run_started',
        entityType: 'experiment_run',
        entityId: run.id,
        requestId,
        metadata: { expItemId: item.id, mode, attempt: run.attempt },
      });

      try {
        await this.queue.sendExperimentRun(run.id, requestId);
      } catch (error: unknown) {
        this.logger.error(
          `experiment.run enqueue failed runId=${run.id} requestId=${requestId}: ${
            error instanceof Error ? error.message : 'unknown error'
          }`,
        );
        await this.prisma.experimentRun.update({
          where: { id: run.id },
          data: {
            status: 'failed',
            error: 'ENQUEUE_FAILED',
            finishedAt: new Date(),
            durationMs: 0,
          },
        });
      }
    }

    const rows = await this.prisma.experimentRun.findMany({
      where: { id: { in: runIds } },
      include: { evaluation: true },
      orderBy: [{ mode: 'asc' }, { attempt: 'desc' }],
    });
    return { runs: rows.map(toLabRun) };
  }

  async saveEvaluation(
    actor: AdminPrincipal,
    runId: string,
    input: EvaluationInput,
    requestId: string,
  ): Promise<Evaluation> {
    const run = await this.prisma.experimentRun.findFirst({
      where: { id: runId, item: { createdBy: actor.userId } },
      select: { id: true, status: true, expItemId: true },
    });
    if (!run) {
      throw apiErrors.runNotFound();
    }
    if (run.status !== 'succeeded') {
      throw apiErrors.runNotEvaluable();
    }

    const data = {
      verdict: input.verdict,
      commercialScore: input.commercialScore,
      lithuanianScore: input.lithuanianScore,
      identificationOk: input.identificationOk,
      attributesOk: input.attributesOk,
      priceOk: input.priceOk,
      criticalFactualErrors: input.criticalFactualErrors as unknown as Prisma.InputJsonValue,
      criticalSafetyErrors: input.criticalSafetyErrors as unknown as Prisma.InputJsonValue,
      noncriticalErrors: input.noncriticalErrors as unknown as Prisma.InputJsonValue,
      notes: input.notes,
      evaluator: input.evaluator,
    };

    const saved = await this.prisma.experimentEvaluation.upsert({
      where: { runId },
      create: { runId, ...data, evaluatedAt: new Date() },
      update: { ...data, evaluatedAt: new Date() },
    });

    await this.audit.log({
      actorId: actor.userId,
      action: 'lab.evaluation_saved',
      entityType: 'experiment_run',
      entityId: runId,
      requestId,
      metadata: { expItemId: run.expItemId, verdict: input.verdict },
    });

    return toEvaluation(saved) as Evaluation;
  }

  private async createRun(
    expItemId: string,
    mode: ExperimentMode,
    snapshot: ReturnType<typeof buildExperimentInputSnapshot>,
  ): Promise<{ id: string; attempt: number }> {
    for (let retry = 0; retry < 2; retry += 1) {
      const last = await this.prisma.experimentRun.findFirst({
        where: { expItemId, mode },
        orderBy: { attempt: 'desc' },
        select: { attempt: true },
      });
      try {
        return await this.prisma.experimentRun.create({
          data: {
            expItemId,
            mode,
            attempt: (last?.attempt ?? 0) + 1,
            status: 'queued',
            provider: EXPERIMENT_MOCK_PROVIDER,
            modelId: EXPERIMENT_MOCK_MODEL_ID,
            promptVersion: EXPERIMENT_PROMPT_VERSION,
            parameters: MOCK_PARAMETERS,
            inputSnapshot: snapshot as unknown as Prisma.InputJsonValue,
          },
          select: { id: true, attempt: true },
        });
      } catch (error: unknown) {
        if (!isUniqueViolation(error) || retry === 1) {
          throw error;
        }
      }
    }
    throw apiErrors.validation({ modes: 'Nepavyko sukurti paleidimo. Bandykite dar kartą.' });
  }

  private async requireDetail(userId: string, id: string): Promise<LabItemDetailRow> {
    const row = await this.prisma.experimentItem.findFirst({
      where: { id, createdBy: userId },
      include: LAB_ITEM_DETAIL_INCLUDE,
    });
    if (!row) {
      throw apiErrors.notFound();
    }
    return row;
  }
}
