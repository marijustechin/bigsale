import type { Prisma } from '@bigsale/db';
import {
  AiRunOutputSchema,
  EvaluationSchema,
  ExperimentInputSnapshotSchema,
  GroundTruthSchema,
  type Evaluation,
  type ExperimentItemStatus,
  type ExperimentRunStatus,
  type GroundTruth,
  type LabIntake,
  type LabItemDetail,
  type LabItemSummary,
  type LabRun,
} from '@bigsale/contracts';

/** Row shape for the lab list: one query, no run payloads. */
export type LabItemListRow = Prisma.ExperimentItemGetPayload<{
  include: {
    intakeItem: { select: { id: true; _count: { select: { photos: true } } } };
    groundTruth: { select: { lockedAt: true } };
    runs: { select: { status: true; evaluation: { select: { id: true } } } };
  };
}>;

/** Row shape for the lab item page: intake photos, ground truth and full runs. */
export type LabItemDetailRow = Prisma.ExperimentItemGetPayload<{
  include: {
    intakeItem: { include: { photos: true } };
    groundTruth: true;
    runs: { include: { evaluation: true } };
  };
}>;

export type LabRunRow = LabItemDetailRow['runs'][number];

export type GroundTruthRow = Prisma.ExperimentGroundTruthGetPayload<Record<string, never>>;

export type EvaluationRow = Prisma.ExperimentEvaluationGetPayload<Record<string, never>>;

export const LAB_ITEM_LIST_INCLUDE = {
  intakeItem: { select: { id: true, _count: { select: { photos: true } } } },
  groundTruth: { select: { lockedAt: true } },
  runs: { select: { status: true, evaluation: { select: { id: true } } } },
} satisfies Prisma.ExperimentItemInclude;

export const LAB_ITEM_DETAIL_INCLUDE = {
  intakeItem: { include: { photos: { orderBy: { sortOrder: 'asc' as const } } } },
  groundTruth: true,
  runs: {
    include: { evaluation: true },
    orderBy: [{ mode: 'asc' as const }, { attempt: 'desc' as const }],
  },
} satisfies Prisma.ExperimentItemInclude;

/**
 * Status is derived (BS-004 simplification S4) instead of stored: there is no
 * column that could drift from the runs it is supposed to describe.
 */
export function deriveStatus(params: {
  groundTruthLocked: boolean;
  runs: { status: ExperimentRunStatus }[];
}): ExperimentItemStatus {
  if (!params.groundTruthLocked) {
    return 'draft';
  }
  if (params.runs.length === 0) {
    return 'ground_truth_locked';
  }
  if (params.runs.some((run) => run.status === 'queued' || run.status === 'running')) {
    return 'running';
  }
  if (params.runs.some((run) => run.status === 'failed')) {
    return 'needs_attention';
  }
  return 'completed';
}

function iso(value: Date | null): string | null {
  return value ? value.toISOString() : null;
}

export function toGroundTruth(row: GroundTruthRow | null): GroundTruth | null {
  if (!row) {
    return null;
  }
  return GroundTruthSchema.parse({
    model: row.model,
    manufacturer: row.manufacturer,
    attributes: row.attributes,
    condition: row.condition,
    defects: row.defects,
    included: row.included,
    marketPriceCents: row.marketPriceCents,
    priceSources: row.priceSources,
    safetyFlags: row.safetyFlags,
    evaluator: row.evaluator,
    recordedAt: row.recordedAt.toISOString(),
    lockedAt: iso(row.lockedAt),
  });
}

export function toEvaluation(row: EvaluationRow | null): Evaluation | null {
  if (!row) {
    return null;
  }
  return EvaluationSchema.parse({
    verdict: row.verdict,
    commercialScore: row.commercialScore,
    lithuanianScore: row.lithuanianScore,
    identificationOk: row.identificationOk,
    attributesOk: row.attributesOk,
    priceOk: row.priceOk,
    criticalFactualErrors: row.criticalFactualErrors,
    criticalSafetyErrors: row.criticalSafetyErrors,
    noncriticalErrors: row.noncriticalErrors,
    notes: row.notes,
    evaluator: row.evaluator,
    evaluatedAt: row.evaluatedAt.toISOString(),
  });
}

export function toLabRun(row: LabRunRow): LabRun {
  const hasCost = row.inputTokens !== null && row.costMicroUsd !== null;
  return {
    id: row.id,
    expItemId: row.expItemId,
    mode: row.mode,
    attempt: row.attempt,
    status: row.status,
    provider: row.provider,
    modelId: row.modelId,
    promptVersion: row.promptVersion,
    parameters: (row.parameters ?? {}) as Record<string, unknown>,
    inputSnapshot: ExperimentInputSnapshotSchema.parse(row.inputSnapshot),
    output: row.output === null ? null : AiRunOutputSchema.parse(row.output),
    error: row.error,
    startedAt: iso(row.startedAt),
    finishedAt: iso(row.finishedAt),
    durationMs: row.durationMs,
    cost: hasCost
      ? {
          inputTokens: row.inputTokens ?? 0,
          outputTokens: row.outputTokens ?? 0,
          reasoningTokens: row.reasoningTokens ?? 0,
          searchCalls: row.searchCalls ?? 0,
          costMicroUsd: row.costMicroUsd ?? 0,
        }
      : null,
    evaluation: toEvaluation(row.evaluation),
  };
}

function toIntake(row: LabItemDetailRow['intakeItem']): LabIntake {
  return {
    id: row.id,
    barcode: row.barcode,
    condition: row.condition,
    physicalCheck: row.physicalCheck,
    costCents: row.costCents,
    createdAt: row.createdAt.toISOString(),
    photos: row.photos.map((photo) => ({
      id: photo.id,
      sortOrder: photo.sortOrder,
      status: photo.status,
      width: photo.width,
      height: photo.height,
      errorCode: photo.errorCode,
    })),
  };
}

export function toLabItemSummary(
  row: LabItemListRow | LabItemDetailRow,
  photoCount: number,
): LabItemSummary {
  const runs: { status: ExperimentRunStatus; evaluation: { id: string } | null }[] = row.runs;
  const evaluatedCount = runs.filter((run) => run.evaluation !== null).length;
  return {
    id: row.id,
    intakeItemId: row.intakeItemId,
    category: row.category,
    titleHint: row.titleHint,
    status: deriveStatus({
      groundTruthLocked: Boolean(row.groundTruth?.lockedAt),
      runs,
    }),
    photoCount,
    runCount: runs.length,
    evaluatedCount,
    groundTruthLocked: Boolean(row.groundTruth?.lockedAt),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function toLabItemDetail(row: LabItemDetailRow): LabItemDetail {
  const summary = toLabItemSummary(row, row.intakeItem.photos.length);
  return {
    ...summary,
    intake: toIntake(row.intakeItem),
    groundTruth: toGroundTruth(row.groundTruth),
    runs: row.runs.map(toLabRun),
  };
}
