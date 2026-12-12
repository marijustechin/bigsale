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
  GROUND_TRUTH_ALREADY_LOCKED: 'GROUND_TRUTH_ALREADY_LOCKED',
  RUN_NOT_FOUND: 'RUN_NOT_FOUND',
  RUN_NOT_EVALUABLE: 'RUN_NOT_EVALUABLE',
  RUN_NOT_REVIEWABLE: 'RUN_NOT_REVIEWABLE',
  CATALOG_SOURCE_NOT_FOUND: 'CATALOG_SOURCE_NOT_FOUND',
  PRODUCT_NOT_PUBLISHABLE: 'PRODUCT_NOT_PUBLISHABLE',
  PRODUCT_ALREADY_PUBLISHED: 'PRODUCT_ALREADY_PUBLISHED',
  PRODUCT_MANUALLY_EDITED: 'PRODUCT_MANUALLY_EDITED',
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

/** Product lifecycle in the catalog. */
export const ProductStatusSchema = z.enum(['draft', 'published', 'hidden']);

export type ProductStatus = z.infer<typeof ProductStatusSchema>;

/** Human-facing state of one intake item in the admin, not the photo status. */
export const ItemWorkflowStateSchema = z.enum(['processing', 'published', 'unpublished']);

export type ItemWorkflowState = z.infer<typeof ItemWorkflowStateSchema>;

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
  /** Product or latest AI title; absent until the AI has produced a card. */
  title: z.string().nullable().optional(),
  /** First ready photo, used for the admin thumbnail. */
  primaryPhotoId: UuidSchema.nullable().optional(),
  productId: UuidSchema.nullable().optional(),
  productStatus: ProductStatusSchema.nullable().optional(),
  workflowState: ItemWorkflowStateSchema.optional(),
  workflowMessage: z.string().nullable().optional(),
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
  productId: UuidSchema.nullable().optional(),
  productStatus: ProductStatusSchema.nullable().optional(),
  workflowState: ItemWorkflowStateSchema.optional(),
  workflowMessage: z.string().nullable().optional(),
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

/** Starts a new AI attempt for an existing intake item (normal admin action). */
export const ReprocessItemResponseSchema = z.object({
  runId: UuidSchema,
  attempt: z.number().int().min(1),
});

export type ReprocessItemResponse = z.infer<typeof ReprocessItemResponseSchema>;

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

/** BS-005: the real adapter. Model id comes from `LLM_MODEL`. */
export const EXPERIMENT_OPENAI_PROVIDER = 'openai';
/** v9: safetyFlags – tik pirkėjo įspėjimai; blokuoja tik konkretus LLM `blockingIssue`. */
export const OPENAI_PROMPT_VERSION = 'openai-intake-v9';

/**
 * Derived item status. BS-005 drops `ground_truth_locked`: the ground truth is
 * an optional tool, so a locked reference no longer describes the item itself.
 */
export const ExperimentItemStatusSchema = z.enum([
  'draft',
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

/** A concrete question about a fact that is required for publishing but missing. */
export const AiRunMissingInformationSchema = z.object({
  field: z.string().min(1).max(200),
  question: z.string().min(1).max(500),
});

export type AiRunMissingInformation = z.infer<typeof AiRunMissingInformationSchema>;

/**
 * Structured AI proposal. BS-004 shipped a mock-only literal `isMock: true`;
 * BS-005 widens it to boolean and adds `title` + `missingInformation`. Both new
 * fields default so already stored BS-004 mock rows keep parsing.
 */
export const AiRunOutputSchema = z.object({
  isMock: z.boolean(),
  title: z.string().nullable().default(null),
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
  /** Ordinary buyer-facing safety warnings; never a publication gate. */
  safetyFlags: z.array(z.string()),
  /** Concrete, model-decided reason the item must not be sold; null normally. */
  blockingIssue: z.string().nullable().default(null),
  sources: z.array(AiRunSourceSchema),
  missingInformation: z.array(AiRunMissingInformationSchema).default([]),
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
  acceptedAt: z.iso.datetime().nullable(),
  feedback: z.string().nullable(),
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

/**
 * Creating an item for AI processing takes no mandatory classification: the
 * category is a human label for the list and the adapter proposes its own.
 */
export const CreateLabItemRequestSchema = z.object({
  intakeItemId: UuidSchema,
  category: z
    .string()
    .trim()
    .max(100)
    .optional()
    .transform((value) => (value === undefined || value === '' ? 'Nenustatyta' : value)),
  titleHint: z.string().trim().max(200).nullable().default(null),
});

export type CreateLabItemRequest = z.input<typeof CreateLabItemRequestSchema>;

/** Validated shape, after the optional category is resolved. */
export type CreateLabItemInput = z.output<typeof CreateLabItemRequestSchema>;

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

/**
 * Human decision on a finished run: accepted, and/or a free-form note. Both
 * fields are optional in practice, so a note can be left without accepting.
 */
export const LabRunReviewRequestSchema = z.object({
  accepted: z.boolean().default(false),
  feedback: z
    .string()
    .trim()
    .max(4000)
    .nullable()
    .default(null)
    .transform((value) => (value === '' ? null : value)),
});

export type LabRunReviewRequest = z.input<typeof LabRunReviewRequestSchema>;

export const LabRunsResponseSchema = z.object({
  runs: z.array(LabRunSchema),
});

export type LabRunsResponse = z.infer<typeof LabRunsResponseSchema>;

// ---------------------------------------------------------------------------
// BS-006 · Catalog and storefront
// ---------------------------------------------------------------------------

/** Buyer-facing characteristic. Source URLs stay in the internal notes. */
export const ProductAttributeSchema = z.object({
  name: z.string().trim().min(1).max(200),
  value: z.string().trim().min(1).max(2000),
});

export type ProductAttribute = z.infer<typeof ProductAttributeSchema>;

export const ProductPhotoSchema = z.object({
  id: UuidSchema,
  sortOrder: z.number().int().min(0),
  width: z.number().int().positive().nullable(),
  height: z.number().int().positive().nullable(),
});

export type ProductPhoto = z.infer<typeof ProductPhotoSchema>;

/** Public storefront card. Never contains AI notes, sources or costs. */
export const StoreProductSummarySchema = z.object({
  id: UuidSchema,
  title: z.string().min(1),
  category: z.string().min(1),
  priceCents: z.number().int().min(0),
  condition: ItemConditionSchema.nullable(),
  conditionNote: z.string().nullable(),
  photoCount: z.number().int().min(0),
  primaryPhotoId: UuidSchema.nullable(),
  publishedAt: z.iso.datetime(),
});

export type StoreProductSummary = z.infer<typeof StoreProductSummarySchema>;

export const StoreProductDetailSchema = StoreProductSummarySchema.extend({
  description: z.string().min(1),
  attributes: z.array(ProductAttributeSchema),
  photos: z.array(ProductPhotoSchema),
  /** Ordinary product safety warnings shown to the buyer. */
  safetyWarnings: z.array(z.string()).default([]),
});

export type StoreProductDetail = z.infer<typeof StoreProductDetailSchema>;

export const StoreProductsResponseSchema = z.object({
  items: z.array(StoreProductSummarySchema),
});

export type StoreProductsResponse = z.infer<typeof StoreProductsResponseSchema>;

export const StoreProductsQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(48),
  q: z.string().trim().max(200).optional(),
});

export type StoreProductsQuery = z.infer<typeof StoreProductsQuerySchema>;

/**
 * Internal AI trace kept on the product. It is returned only by the admin API
 * and never by `/api/store/*`, so pricing rationale and open questions cannot
 * leak to the buyer.
 */
export const ProductInternalNotesSchema = z.object({
  runId: UuidSchema.nullable().default(null),
  provider: z.string().nullable().default(null),
  modelId: z.string().nullable().default(null),
  promptVersion: z.string().nullable().default(null),
  durationMs: z.number().int().min(0).nullable().default(null),
  costMicroUsd: z.number().int().min(0).nullable().default(null),
  identification: z
    .object({
      model: z.string().nullable(),
      manufacturer: z.string().nullable(),
      confidence: z.enum(['low', 'medium', 'high']),
    })
    .nullable()
    .default(null),
  priceSuggestion: AiRunPriceSuggestionSchema.nullable().default(null),
  priceSourceUrl: z.string().nullable().default(null),
  safetyFlags: z.array(z.string()).default([]),
  blockingIssue: z.string().nullable().default(null),
  warnings: z.array(z.string()).default([]),
  missingInformation: z.array(AiRunMissingInformationSchema).default([]),
  sources: z.array(AiRunSourceSchema).default([]),
});

export type ProductInternalNotes = z.infer<typeof ProductInternalNotesSchema>;

export const AdminProductSummarySchema = z.object({
  id: UuidSchema,
  intakeItemId: UuidSchema,
  runId: UuidSchema.nullable(),
  status: ProductStatusSchema,
  title: z.string().min(1),
  priceCents: z.number().int().min(0),
  category: z.string().min(1),
  condition: ItemConditionSchema.nullable(),
  photoCount: z.number().int().min(0),
  publicationIssues: z.array(z.string()),
  publishedAt: z.iso.datetime().nullable(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export type AdminProductSummary = z.infer<typeof AdminProductSummarySchema>;

export const AdminProductDetailSchema = AdminProductSummarySchema.extend({
  description: z.string().min(1),
  conditionNote: z.string().nullable(),
  attributes: z.array(ProductAttributeSchema),
  photos: z.array(ProductPhotoSchema),
  internalNotes: ProductInternalNotesSchema,
});

export type AdminProductDetail = z.infer<typeof AdminProductDetailSchema>;

export const AdminProductsResponseSchema = z.object({
  items: z.array(AdminProductSummarySchema),
});

export type AdminProductsResponse = z.infer<typeof AdminProductsResponseSchema>;

export const AdminProductCandidateSchema = z.object({
  intakeItemId: UuidSchema,
  runId: UuidSchema,
  title: z.string().nullable(),
  priceCents: z.number().int().min(0).nullable(),
  photoCount: z.number().int().min(0),
  createdAt: z.iso.datetime(),
  publishable: z.boolean(),
  issues: z.array(z.string()),
});

export type AdminProductCandidate = z.infer<typeof AdminProductCandidateSchema>;

export const AdminProductCandidatesResponseSchema = z.object({
  items: z.array(AdminProductCandidateSchema),
});

export type AdminProductCandidatesResponse = z.infer<
  typeof AdminProductCandidatesResponseSchema
>;

export const PublishProductRequestSchema = z.object({
  intakeItemId: UuidSchema,
});

export type PublishProductRequest = z.infer<typeof PublishProductRequestSchema>;

export const ProductUpdateRequestSchema = z.object({
  title: z.string().trim().min(1, 'Pavadinimas privalomas').max(200),
  description: z.string().trim().min(1, 'Aprašymas privalomas').max(8000),
  category: z.string().trim().min(1, 'Kategorija privaloma').max(200),
  condition: ItemConditionSchema.nullable(),
  conditionNote: z
    .string()
    .trim()
    .max(4000)
    .nullable()
    .default(null)
    .transform((value) => (value === '' ? null : value)),
  priceCents: z.number().int().min(0).max(99_999_999),
  attributes: z.array(ProductAttributeSchema).max(40),
});

export type ProductUpdateRequest = z.input<typeof ProductUpdateRequestSchema>;

export type ProductUpdateInput = z.output<typeof ProductUpdateRequestSchema>;

export const ProductStatusRequestSchema = z.object({
  status: ProductStatusSchema,
});

export type ProductStatusRequest = z.infer<typeof ProductStatusRequestSchema>;

export const ProductIdParamsSchema = z.object({
  id: UuidSchema,
});

export const StoreProductIdParamsSchema = z.object({
  id: UuidSchema,
});

export const StoreProductPhotoParamsSchema = z.object({
  id: UuidSchema,
  photoId: UuidSchema,
  variant: PhotoVariantSchema,
});

export const ProductIntakeIdParamsSchema = z.object({
  intakeItemId: UuidSchema,
});

export interface ProductPublicationEvaluation {
  publishable: boolean;
  issues: string[];
}

/** Fields that are genuinely required before a buyer may see the product. */
const REQUIRED_PUBLISH_FIELDS = new Set(['title', 'description', 'category', 'price', 'photos']);

/**
 * Deterministic publication gate, shared by the worker (auto-publish) and the
 * API (manual publish of an existing run). Safety wins: any safety flag blocks.
 */
export function evaluateProductPublication(input: {
  output: AiRunOutput | null;
  photoCount: number;
  intakeCondition: ItemCondition | null;
}): ProductPublicationEvaluation {
  const issues: string[] = [];
  const output = input.output;

  if (!output) {
    issues.push('Nėra AI rezultato.');
  } else if (output.isMock) {
    issues.push('Bandomasis (mock) AI rezultatas nepublikuojamas.');
  }

  if (!output?.title?.trim()) {
    issues.push('Trūksta pavadinimo.');
  }
  if (!output?.description?.trim()) {
    issues.push('Trūksta aprašymo.');
  }
  if (!output?.category?.trim()) {
    issues.push('Trūksta kategorijos.');
  }
  if (!output?.priceSuggestion || output.priceSuggestion.amountCents <= 0) {
    issues.push('Trūksta kainos su rinkos šaltiniu.');
  }
  if (input.photoCount < 1) {
    issues.push('Trūksta nuotraukos.');
  }
  if (!output?.condition?.trim() && !input.intakeCondition) {
    issues.push('Trūksta būklės.');
  }
  if (output?.blockingIssue?.trim()) {
    issues.push(`Prekė neparduodama: ${output.blockingIssue}`);
  }
  for (const missing of output?.missingInformation ?? []) {
    if (REQUIRED_PUBLISH_FIELDS.has(missing.field.toLowerCase())) {
      issues.push(`Trūksta būtino fakto (${missing.field}): ${missing.question}`);
    }
  }

  return { publishable: issues.length === 0, issues };
}

export interface ProductRunSource {
  runId: string;
  provider: string;
  modelId: string;
  promptVersion: string;
  durationMs: number | null;
  costMicroUsd: number | null;
}

export interface ProductDraftFromRun {
  title: string;
  description: string;
  category: string;
  condition: ItemCondition | null;
  conditionNote: string | null;
  priceCents: number;
  attributes: ProductAttribute[];
  internalNotes: ProductInternalNotes;
  publicationIssues: string[];
  status: Extract<ProductStatus, 'draft' | 'published'>;
  publishedAt: string | null;
}

/**
 * Maps one validated AI card to a product row. The only place that decides how
 * AI output becomes catalog data; both the worker and the API use it.
 */
export function buildProductFromRun(params: {
  output: AiRunOutput;
  intakeCondition: ItemCondition | null;
  photoCount: number;
  run: ProductRunSource;
  now?: Date;
}): ProductDraftFromRun {
  const { output, intakeCondition, photoCount, run } = params;
  const evaluation = evaluateProductPublication({ output, photoCount, intakeCondition });
  const now = params.now ?? new Date();

  const attributes: ProductAttribute[] = [];
  for (const attribute of output.attributes) {
    if (attribute.value === null || attribute.value.trim() === '') {
      continue;
    }
    attributes.push({
      name: attribute.name.trim(),
      value: attribute.value.trim(),
    });
    if (attributes.length >= 40) {
      break;
    }
  }

  const internalNotes: ProductInternalNotes = {
    runId: run.runId,
    provider: run.provider,
    modelId: run.modelId,
    promptVersion: run.promptVersion,
    durationMs: run.durationMs,
    costMicroUsd: run.costMicroUsd,
    identification: output.identification,
    priceSuggestion: output.priceSuggestion,
    priceSourceUrl: output.priceSuggestion?.sourceUrl ?? null,
    safetyFlags: output.safetyFlags,
    blockingIssue: output.blockingIssue,
    warnings: output.warnings,
    missingInformation: output.missingInformation,
    sources: output.sources,
  };

  return {
    title: output.title?.trim() || 'Nepavadinta prekė',
    description: output.description.trim(),
    category: output.category?.trim() || 'Kita',
    condition: intakeCondition,
    conditionNote: output.condition?.trim() || null,
    priceCents: output.priceSuggestion?.amountCents ?? 0,
    attributes,
    internalNotes,
    publicationIssues: evaluation.issues,
    status: evaluation.publishable ? 'published' : 'draft',
    publishedAt: evaluation.publishable ? now.toISOString() : null,
  };
}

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
