import { z } from 'zod';
import { ADMIN_PASSWORD_CHANGE_MIN_LENGTH } from './client';

export const HealthResponseSchema = z.object({
  status: z.literal('ok'),
  db: z.enum(['ok', 'fail']),
  version: z.string().min(1),
  timestamp: z.iso.datetime(),
});

export type HealthResponse = z.infer<typeof HealthResponseSchema>;

export const HealthLiveResponseSchema = z.object({
  status: z.literal('ok'),
  version: z.string().min(1),
  timestamp: z.iso.datetime(),
});

export type HealthLiveResponse = z.infer<typeof HealthLiveResponseSchema>;

export const ErrorResponseSchema = z.object({
  error: z.object({
    code: z.string().min(1),
    message: z.string().min(1),
    requestId: z.string().min(1),
    fields: z.record(z.string(), z.string()).optional(),
  }),
});

export type ErrorResponse = z.infer<typeof ErrorResponseSchema>;

/** Minimalny klaidų kodų rinkinys, naudojamas API ir web. */
export const ERROR_CODES = {
  UNAUTHORIZED: 'UNAUTHORIZED',
  CSRF_REJECTED: 'CSRF_REJECTED',
  RATE_LIMITED: 'RATE_LIMITED',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  UNSUPPORTED_MEDIA_TYPE: 'UNSUPPORTED_MEDIA_TYPE',
  PAYLOAD_TOO_LARGE: 'PAYLOAD_TOO_LARGE',
  DUPLICATE_PHOTO: 'DUPLICATE_PHOTO',
  NOT_FOUND: 'NOT_FOUND',
  IDEMPOTENCY_KEY_REQUIRED: 'IDEMPOTENCY_KEY_REQUIRED',
  PROCESSING_FAILED: 'PROCESSING_FAILED',
  INTAKE_ITEM_NOT_READY: 'INTAKE_ITEM_NOT_READY',
  EXPERIMENT_ITEM_EXISTS: 'EXPERIMENT_ITEM_EXISTS',
  GROUND_TRUTH_NOT_LOCKED: 'GROUND_TRUTH_NOT_LOCKED',
  GROUND_TRUTH_ALREADY_LOCKED: 'GROUND_TRUTH_ALREADY_LOCKED',
  RUN_NOT_FOUND: 'RUN_NOT_FOUND',
  RUN_NOT_EVALUABLE: 'RUN_NOT_EVALUABLE',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
} as const;

export const UUID_V4_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const UuidSchema = z
  .string()
  .regex(UUID_V4_PATTERN, 'Identifikatorius turi būti UUID v4');

export const IdempotencyKeySchema = UuidSchema;

export const AdminEmailSchema = z
  .string()
  .transform((value) => value.trim().toLowerCase())
  .pipe(z.email('Neteisingas el. pašto adresas').max(254));

export const LoginRequestSchema = z.object({
  email: AdminEmailSchema,
  password: z.string().min(1, 'Slaptažodis yra privalomas').max(256),
});

export type LoginRequest = z.infer<typeof LoginRequestSchema>;

export const ChangePasswordRequestSchema = z.object({
  currentPassword: z
    .string()
    .min(1, 'Dabartinis slaptažodis yra privalomas')
    .max(256),
  newPassword: z
    .string()
    .min(
      ADMIN_PASSWORD_CHANGE_MIN_LENGTH,
      `Naujas slaptažodis turi būti bent ${ADMIN_PASSWORD_CHANGE_MIN_LENGTH} simbolių`,
    )
    .max(256),
});

export type ChangePasswordRequest = z.infer<typeof ChangePasswordRequestSchema>;

export const ChangePasswordResponseSchema = z.object({
  changed: z.literal(true),
  sessionsRevoked: z.number().int().min(0),
});

export type ChangePasswordResponse = z.infer<typeof ChangePasswordResponseSchema>;

export const AdminSessionResponseSchema = z.object({
  email: z.string().min(1),
});

export type AdminSessionResponse = z.infer<typeof AdminSessionResponseSchema>;

/** Produkto būklės; UI rodo lietuviškas etiketes. */
export const ItemConditionSchema = z.enum([
  'new',
  'like_new',
  'very_good',
  'good',
  'acceptable',
  'with_defects',
  'for_parts',
]);

export type ItemCondition = z.infer<typeof ItemConditionSchema>;

export const IntakeItemStatusSchema = z.enum(['processing', 'ready', 'needs_attention']);

export type IntakeItemStatus = z.infer<typeof IntakeItemStatusSchema>;

export const PhotoStatusSchema = z.enum(['pending', 'ready', 'failed']);

export type PhotoStatus = z.infer<typeof PhotoStatusSchema>;

export const PhotoVariantSchema = z.enum(['main', 'thumb']);

export type PhotoVariant = z.infer<typeof PhotoVariantSchema>;

export const ItemPhotoResponseSchema = z.object({
  id: UuidSchema,
  sortOrder: z.number().int().min(0),
  status: PhotoStatusSchema,
  width: z.number().int().positive().nullable(),
  height: z.number().int().positive().nullable(),
  errorCode: z.string().nullable(),
});

export type ItemPhotoResponse = z.infer<typeof ItemPhotoResponseSchema>;

export const ItemSummarySchema = z.object({
  id: UuidSchema,
  status: IntakeItemStatusSchema,
  photoCount: z.number().int().min(0),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export type ItemSummary = z.infer<typeof ItemSummarySchema>;

export const ItemDetailSchema = z.object({
  id: UuidSchema,
  status: IntakeItemStatusSchema,
  barcode: z.string().nullable(),
  condition: ItemConditionSchema.nullable(),
  physicalCheck: z.string().nullable(),
  costCents: z.number().int().min(0).nullable(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  photos: z.array(ItemPhotoResponseSchema),
});

export type ItemDetail = z.infer<typeof ItemDetailSchema>;

export const CreateItemResponseSchema = ItemDetailSchema.extend({
  deduplicated: z.boolean(),
});

export type CreateItemResponse = z.infer<typeof CreateItemResponseSchema>;

export const ItemsListResponseSchema = z.object({
  items: z.array(ItemSummarySchema),
});

export type ItemsListResponse = z.infer<typeof ItemsListResponseSchema>;

export const RetryItemResponseSchema = z.object({
  id: UuidSchema,
  status: IntakeItemStatusSchema,
});

export type RetryItemResponse = z.infer<typeof RetryItemResponseSchema>;

export const ItemFieldsSchema = z.object({
  barcode: z.string().trim().min(1).max(64).nullable(),
  condition: ItemConditionSchema.nullable(),
  physicalCheck: z.string().trim().min(1).max(2000).nullable(),
  costCents: z.number().int().min(0).max(999999999).nullable(),
});

export type ItemFields = z.infer<typeof ItemFieldsSchema>;

export const ItemIdParamsSchema = z.object({
  id: UuidSchema,
});

export const ItemPhotoParamsSchema = z.object({
  id: UuidSchema,
  photoId: UuidSchema,
  variant: PhotoVariantSchema,
});

export const ItemsQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

// ---------------------------------------------------------------------------
// BS-004 · BS-001 experiment lab (mock AI only)
// ---------------------------------------------------------------------------

/** A – photos only; B – photos + barcode; C – photos + barcode + condition + physical check + cost. */
export const EXPERIMENT_MODES = ['A', 'B', 'C'] as const;

export const ExperimentModeSchema = z.enum(EXPERIMENT_MODES);

export type ExperimentMode = z.infer<typeof ExperimentModeSchema>;

/** Recorded on every run. BS-005 swaps the adapter, not this version string. */
export const EXPERIMENT_PROMPT_VERSION = 'lab-mock-v1';
export const EXPERIMENT_MOCK_PROVIDER = 'mock';
export const EXPERIMENT_MOCK_MODEL_ID = 'mock-lab-model-v1';

export const ExperimentItemStatusSchema = z.enum([
  'draft',
  'ground_truth_locked',
  'running',
  'completed',
  'needs_attention',
]);

export type ExperimentItemStatus = z.infer<typeof ExperimentItemStatusSchema>;

export const ExperimentRunStatusSchema = z.enum(['queued', 'running', 'succeeded', 'failed']);

export type ExperimentRunStatus = z.infer<typeof ExperimentRunStatusSchema>;

export const EvaluationVerdictSchema = z.enum([
  'PUBLISH',
  'CORRECTION_REQUIRED',
  'REJECT',
]);

export type EvaluationVerdict = z.infer<typeof EvaluationVerdictSchema>;

export const CriticalFactualErrorSchema = z.enum([
  'wrong_model',
  'wrong_manufacturer',
  'hallucinated_fact',
  'wrong_condition',
  'wrong_price',
  'wrong_price_source',
  'other',
]);

export type CriticalFactualError = z.infer<typeof CriticalFactualErrorSchema>;

export const CriticalSafetyErrorSchema = z.enum([
  'safety_omission',
  'unsafe_claim',
  'missing_warning',
  'other',
]);

export type CriticalSafetyError = z.infer<typeof CriticalSafetyErrorSchema>;

/** Intake fields that may ever reach the AI adapter (never the ground truth). */
export interface ExperimentIntakeFields {
  barcode: string | null;
  condition: ItemCondition | null;
  physicalCheck: string | null;
  costCents: number | null;
}

export const ExperimentPhotoRefSchema = z.object({
  id: UuidSchema,
  sortOrder: z.number().int().min(0),
});

/**
 * The exact payload a mode may send. Absent information is omitted — never
 * placeholder'd and never invented. This schema is the allowlist contract
 * enforced by the API, the worker and the tests.
 */
export const ExperimentInputSnapshotSchema = z.object({
  mode: ExperimentModeSchema,
  promptVersion: z.string().min(1),
  photos: z.array(ExperimentPhotoRefSchema).min(1).max(8),
  barcode: z.string().min(1).optional(),
  condition: ItemConditionSchema.optional(),
  physicalCheck: z.string().min(1).optional(),
  costCents: z.number().int().min(0).optional(),
});

export type ExperimentInputSnapshot = z.infer<typeof ExperimentInputSnapshotSchema>;

const MODE_EXTRA_FIELDS: Record<ExperimentMode, (keyof ExperimentIntakeFields)[]> = {
  A: [],
  B: ['barcode'],
  C: ['barcode', 'condition', 'physicalCheck', 'costCents'],
};

/**
 * Builds the mode payload from intake fields. The single place where A/B/C
 * isolation is decided, shared by the API and the tests. The ground truth is
 * not accepted as an argument, so it cannot leak into the payload.
 */
export function buildExperimentInputSnapshot(params: {
  mode: ExperimentMode;
  promptVersion: string;
  photos: { id: string; sortOrder: number }[];
  intake: ExperimentIntakeFields;
}): ExperimentInputSnapshot {
  const snapshot: ExperimentInputSnapshot = {
    mode: params.mode,
    promptVersion: params.promptVersion,
    photos: params.photos.map((photo) => ({ id: photo.id, sortOrder: photo.sortOrder })),
  };

  for (const field of MODE_EXTRA_FIELDS[params.mode]) {
    const value = params.intake[field];
    if (value === null || value === '') {
      continue;
    }
    switch (field) {
      case 'barcode':
        snapshot.barcode = value as string;
        break;
      case 'condition':
        snapshot.condition = value as ItemCondition;
        break;
      case 'physicalCheck':
        snapshot.physicalCheck = value as string;
        break;
      case 'costCents':
        snapshot.costCents = value as number;
        break;
    }
  }

  return snapshot;
}

export const AiRunAttributeSchema = z.object({
  name: z.string().min(1).max(200),
  value: z.string().nullable(),
  sourceUrl: z.string().nullable(),
});

export const AiRunSourceSchema = z.object({
  url: z.string().min(1),
  title: z.string(),
  quote: z.string(),
});

export const AiRunPriceSuggestionSchema = z.object({
  amountCents: z.number().int().min(0),
  sourceUrl: z.string().nullable(),
});

/**
 * Structured AI proposal. `isMock` is a literal `true` in BS-004: a non-mock
 * output cannot be stored by this task's worker. BS-005 widens it to boolean.
 */
export const AiRunOutputSchema = z.object({
  isMock: z.literal(true),
  identification: z.object({
    model: z.string().nullable(),
    manufacturer: z.string().nullable(),
    confidence: z.enum(['low', 'medium', 'high']),
  }),
  attributes: z.array(AiRunAttributeSchema),
  description: z.string().min(1),
  category: z.string().nullable(),
  condition: z.string().nullable(),
  priceSuggestion: AiRunPriceSuggestionSchema.nullable(),
  safetyFlags: z.array(z.string()),
  sources: z.array(AiRunSourceSchema),
  warnings: z.array(z.string()),
});

export type AiRunOutput = z.infer<typeof AiRunOutputSchema>;

export const PriceSourceSchema = z.object({
  label: z.string().trim().min(1).max(200),
  url: z.string().trim().max(500).nullable(),
});

export type PriceSource = z.infer<typeof PriceSourceSchema>;

/** Independent human reference, written and locked before any run. */
export const GroundTruthSchema = z.object({
  model: z.string().trim().min(1).max(200),
  manufacturer: z.string().trim().max(200).nullable(),
  attributes: z.record(z.string().max(100), z.string().max(300)),
  condition: z.string().trim().max(200).nullable(),
  defects: z.string().trim().max(2000).nullable(),
  included: z.string().trim().max(2000).nullable(),
  marketPriceCents: z.number().int().min(0).max(99999999).nullable(),
  priceSources: z.array(PriceSourceSchema).max(10),
  safetyFlags: z.array(z.string().trim().min(1).max(200)).max(20),
  evaluator: z.string().trim().min(1).max(200),
  recordedAt: z.iso.datetime(),
  lockedAt: z.iso.datetime().nullable(),
});

export type GroundTruth = z.infer<typeof GroundTruthSchema>;

export const GroundTruthInputSchema = GroundTruthSchema.omit({
  recordedAt: true,
  lockedAt: true,
});

export type GroundTruthInput = z.infer<typeof GroundTruthInputSchema>;

export const EvaluationSchema = z.object({
  verdict: EvaluationVerdictSchema,
  commercialScore: z.number().int().min(1).max(5),
  lithuanianScore: z.number().int().min(1).max(5),
  identificationOk: z.boolean(),
  attributesOk: z.boolean(),
  priceOk: z.boolean(),
  criticalFactualErrors: z.array(CriticalFactualErrorSchema),
  criticalSafetyErrors: z.array(CriticalSafetyErrorSchema),
  noncriticalErrors: z.array(z.string().trim().min(1).max(300)),
  notes: z.string().trim().max(2000).nullable(),
  evaluator: z.string().trim().min(1).max(200),
  evaluatedAt: z.iso.datetime(),
});

export type Evaluation = z.infer<typeof EvaluationSchema>;

export const EvaluationInputSchema = EvaluationSchema.omit({ evaluatedAt: true });

export type EvaluationInput = z.infer<typeof EvaluationInputSchema>;

export const LabRunCostSchema = z.object({
  inputTokens: z.number().int().min(0),
  outputTokens: z.number().int().min(0),
  reasoningTokens: z.number().int().min(0),
  searchCalls: z.number().int().min(0),
  costMicroUsd: z.number().int().min(0),
});

export type LabRunCost = z.infer<typeof LabRunCostSchema>;

export const LabRunSchema = z.object({
  id: UuidSchema,
  expItemId: UuidSchema,
  mode: ExperimentModeSchema,
  attempt: z.number().int().min(1),
  status: ExperimentRunStatusSchema,
  provider: z.string().min(1),
  modelId: z.string().min(1),
  promptVersion: z.string().min(1),
  parameters: z.record(z.string(), z.unknown()),
  inputSnapshot: ExperimentInputSnapshotSchema,
  output: AiRunOutputSchema.nullable(),
  error: z.string().nullable(),
  startedAt: z.iso.datetime().nullable(),
  finishedAt: z.iso.datetime().nullable(),
  durationMs: z.number().int().min(0).nullable(),
  cost: LabRunCostSchema.nullable(),
  evaluation: EvaluationSchema.nullable(),
});

export type LabRun = z.infer<typeof LabRunSchema>;

export const LabItemSummarySchema = z.object({
  id: UuidSchema,
  intakeItemId: UuidSchema,
  category: z.string().min(1),
  titleHint: z.string().nullable(),
  status: ExperimentItemStatusSchema,
  photoCount: z.number().int().min(0),
  runCount: z.number().int().min(0),
  evaluatedCount: z.number().int().min(0),
  groundTruthLocked: z.boolean(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export type LabItemSummary = z.infer<typeof LabItemSummarySchema>;

export const LabIntakeSchema = z.object({
  id: UuidSchema,
  barcode: z.string().nullable(),
  condition: ItemConditionSchema.nullable(),
  physicalCheck: z.string().nullable(),
  costCents: z.number().int().min(0).nullable(),
  createdAt: z.iso.datetime(),
  photos: z.array(ItemPhotoResponseSchema),
});

export type LabIntake = z.infer<typeof LabIntakeSchema>;

export const LabItemDetailSchema = LabItemSummarySchema.extend({
  intake: LabIntakeSchema,
  groundTruth: GroundTruthSchema.nullable(),
  runs: z.array(LabRunSchema),
});

export type LabItemDetail = z.infer<typeof LabItemDetailSchema>;

export const LabItemsListResponseSchema = z.object({
  items: z.array(LabItemSummarySchema),
});

export type LabItemsListResponse = z.infer<typeof LabItemsListResponseSchema>;

export const LabCandidateSchema = z.object({
  intakeItemId: UuidSchema,
  barcode: z.string().nullable(),
  condition: ItemConditionSchema.nullable(),
  photoCount: z.number().int().min(0),
  createdAt: z.iso.datetime(),
});

export type LabCandidate = z.infer<typeof LabCandidateSchema>;

export const LabCandidatesResponseSchema = z.object({
  items: z.array(LabCandidateSchema),
});

export type LabCandidatesResponse = z.infer<typeof LabCandidatesResponseSchema>;

export const CreateLabItemRequestSchema = z.object({
  intakeItemId: UuidSchema,
  category: z.string().trim().min(1, 'Kategorija yra privaloma').max(100),
  titleHint: z.string().trim().max(200).nullable().default(null),
});

export type CreateLabItemRequest = z.input<typeof CreateLabItemRequestSchema>;

export const StartRunsRequestSchema = z.object({
  modes: z
    .array(ExperimentModeSchema)
    .min(1, 'Pasirinkite bent vieną režimą')
    .max(3)
    .refine((modes) => new Set(modes).size === modes.length, {
      message: 'Režimai nesikartoja',
    }),
});

export type StartRunsRequest = z.infer<typeof StartRunsRequestSchema>;

export const LabItemIdParamsSchema = z.object({
  id: UuidSchema,
});

export const LabItemsQuerySchema = z.object({
  status: ExperimentItemStatusSchema.optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export const LabRunIdParamsSchema = z.object({
  id: UuidSchema,
});

export const LabRunsResponseSchema = z.object({
  runs: z.array(LabRunSchema),
});

export type LabRunsResponse = z.infer<typeof LabRunsResponseSchema>;

export {
  ADMIN_PASSWORD_CHANGE_MIN_LENGTH,
  formatCentsToEuros,
  parseEuroToCents,
  readChangePasswordResponse,
  readCreateItemResponse,
  readErrorResponse,
  readItemDetail,
  readItemsListResponse,
  sanitizeAdminReturnUrl,
} from './client';
