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
