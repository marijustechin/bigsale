import type {
  ChangePasswordResponse,
  CreateItemResponse,
  ErrorResponse,
  IntakeItemStatus,
  ItemDetail,
  ItemPhotoResponse,
  ItemsListResponse,
  ItemSummary,
  ItemCondition,
  ItemWorkflowState,
  PhotoStatus,
  ProductStatus,
} from './index';

/**
 * Client-safe contract helpers. This module must never import Zod (or the
 * schema module at runtime): the browser only needs small type guards, which
 * keeps the admin JS bundle inside the QUALITY.md budget.
 */

/** Minimum length for a password chosen while logged in (no composition rules). */
export const ADMIN_PASSWORD_CHANGE_MIN_LENGTH = 8;

/** Keep in sync with `AI_MEMORY_MAX_LENGTH` in `index.ts`. */
export const AI_MEMORY_MAX_LENGTH = 20_000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

function isNullableString(value: unknown): value is string | null {
  return value === null || typeof value === 'string';
}

const ITEM_STATUSES = new Set<IntakeItemStatus>(['processing', 'ready', 'needs_attention']);
const PHOTO_STATUSES = new Set<PhotoStatus>(['pending', 'ready', 'failed']);
const WORKFLOW_STATES = new Set<ItemWorkflowState>([
  'processing',
  'published',
  'unpublished',
]);
const PRODUCT_STATUSES = new Set<ProductStatus>(['draft', 'published', 'hidden']);
const CONDITIONS = new Set<ItemCondition>([
  'new',
  'like_new',
  'very_good',
  'good',
  'acceptable',
  'with_defects',
  'for_parts',
]);

function isItemStatus(value: unknown): value is IntakeItemStatus {
  return typeof value === 'string' && ITEM_STATUSES.has(value as IntakeItemStatus);
}

function isPhotoStatus(value: unknown): value is PhotoStatus {
  return typeof value === 'string' && PHOTO_STATUSES.has(value as PhotoStatus);
}

function isCondition(value: unknown): value is ItemCondition | null {
  return value === null || (typeof value === 'string' && CONDITIONS.has(value as ItemCondition));
}

function isWorkflowState(value: unknown): value is ItemWorkflowState {
  return typeof value === 'string' && WORKFLOW_STATES.has(value as ItemWorkflowState);
}

function isProductStatus(value: unknown): value is ProductStatus | null {
  return value === null || (typeof value === 'string' && PRODUCT_STATUSES.has(value as ProductStatus));
}

interface ItemWorkflowExtras {
  productId?: string | null;
  productStatus?: ProductStatus | null;
  workflowState?: ItemWorkflowState;
  workflowMessage?: string | null;
}

/** Optional workflow fields are validated only when present. */
function readWorkflowExtras(value: Record<string, unknown>): ItemWorkflowExtras | null {
  const extras: ItemWorkflowExtras = {};
  if ('productId' in value) {
    if (!isNullableString(value.productId)) {
      return null;
    }
    extras.productId = value.productId;
  }
  if ('productStatus' in value) {
    if (!isProductStatus(value.productStatus)) {
      return null;
    }
    extras.productStatus = value.productStatus;
  }
  if ('workflowState' in value) {
    if (!isWorkflowState(value.workflowState)) {
      return null;
    }
    extras.workflowState = value.workflowState;
  }
  if ('workflowMessage' in value) {
    if (!isNullableString(value.workflowMessage)) {
      return null;
    }
    extras.workflowMessage = value.workflowMessage;
  }
  return extras;
}

export function readErrorResponse(value: unknown): ErrorResponse | null {
  if (!isRecord(value) || !isRecord(value.error)) {
    return null;
  }
  const { code, message, requestId, fields } = value.error;
  if (!isString(code) || !isString(message) || !isString(requestId)) {
    return null;
  }
  let normalizedFields: Record<string, string> | undefined;
  if (isRecord(fields)) {
    const entries = Object.entries(fields).filter(
      (entry): entry is [string, string] => typeof entry[1] === 'string',
    );
    if (entries.length > 0) {
      normalizedFields = Object.fromEntries(entries);
    }
  }
  return {
    error: {
      code,
      message,
      requestId,
      ...(normalizedFields ? { fields: normalizedFields } : {}),
    },
  };
}

function readPhoto(value: unknown): ItemPhotoResponse | null {
  if (!isRecord(value)) {
    return null;
  }
  if (
    !isString(value.id) ||
    typeof value.sortOrder !== 'number' ||
    !isPhotoStatus(value.status) ||
    !isNullableString(value.errorCode)
  ) {
    return null;
  }
  const width = typeof value.width === 'number' ? value.width : null;
  const height = typeof value.height === 'number' ? value.height : null;
  return {
    id: value.id,
    sortOrder: value.sortOrder,
    status: value.status,
    width,
    height,
    errorCode: value.errorCode,
  };
}

export function readItemDetail(value: unknown): ItemDetail | null {
  if (!isRecord(value)) {
    return null;
  }
  if (
    !isString(value.id) ||
    !isItemStatus(value.status) ||
    !isNullableString(value.barcode) ||
    !isCondition(value.condition) ||
    !isNullableString(value.physicalCheck) ||
    !isString(value.createdAt) ||
    !isString(value.updatedAt) ||
    !Array.isArray(value.photos) ||
    (value.costCents !== null && typeof value.costCents !== 'number')
  ) {
    return null;
  }
  const extras = readWorkflowExtras(value);
  if (!extras) {
    return null;
  }
  const photos: ItemPhotoResponse[] = [];
  for (const photo of value.photos) {
    const parsed = readPhoto(photo);
    if (!parsed) {
      return null;
    }
    photos.push(parsed);
  }
  return {
    id: value.id,
    status: value.status,
    barcode: value.barcode,
    condition: value.condition,
    physicalCheck: value.physicalCheck,
    costCents: value.costCents as number | null,
    ...extras,
    createdAt: value.createdAt,
    updatedAt: value.updatedAt,
    photos,
  };
}

export function readCreateItemResponse(value: unknown): CreateItemResponse | null {
  const detail = readItemDetail(value);
  if (!detail || !isRecord(value) || typeof value.deduplicated !== 'boolean') {
    return null;
  }
  return { ...detail, deduplicated: value.deduplicated };
}

function readSummary(value: unknown): ItemSummary | null {
  if (!isRecord(value)) {
    return null;
  }
  if (
    !isString(value.id) ||
    !isItemStatus(value.status) ||
    typeof value.photoCount !== 'number' ||
    !isString(value.createdAt) ||
    !isString(value.updatedAt)
  ) {
    return null;
  }
  const extras = readWorkflowExtras(value);
  if (!extras) {
    return null;
  }
  let title: string | null | undefined;
  if ('title' in value) {
    if (!isNullableString(value.title)) {
      return null;
    }
    title = value.title;
  }
  let primaryPhotoId: string | null | undefined;
  if ('primaryPhotoId' in value) {
    if (!isNullableString(value.primaryPhotoId)) {
      return null;
    }
    primaryPhotoId = value.primaryPhotoId;
  }
  return {
    id: value.id,
    status: value.status,
    photoCount: value.photoCount,
    ...(title !== undefined ? { title } : {}),
    ...(primaryPhotoId !== undefined ? { primaryPhotoId } : {}),
    ...extras,
    createdAt: value.createdAt,
    updatedAt: value.updatedAt,
  };
}

export function readItemsListResponse(value: unknown): ItemsListResponse | null {  if (!isRecord(value) || !Array.isArray(value.items)) {
    return null;
  }
  const items: ItemSummary[] = [];
  for (const item of value.items) {
    const parsed = readSummary(item);
    if (!parsed) {
      return null;
    }
    items.push(parsed);
  }
  return { items };
}

export function readChangePasswordResponse(value: unknown): ChangePasswordResponse | null {
  if (
    !isRecord(value) ||
    value.changed !== true ||
    typeof value.sessionsRevoked !== 'number' ||
    !Number.isInteger(value.sessionsRevoked) ||
    value.sessionsRevoked < 0
  ) {
    return null;
  }
  return { changed: true, sessionsRevoked: value.sessionsRevoked };
}

/**
 * Parses a euro amount typed by a worker (`12`, `12,5`, `12.50`) into integer
 * cents. Returns `null` for anything that is not a non-negative amount with at
 * most two decimals; never uses floating point arithmetic.
 */
export function parseEuroToCents(input: string): number | null {
  const normalized = input.trim().replace(',', '.');
  const match = /^(\d{1,7})(?:\.(\d{1,2}))?$/.exec(normalized);
  if (!match) {
    return null;
  }
  const euros = Number(match[1]);
  const centsPart = (match[2] ?? '').padEnd(2, '0');
  const cents = Number(centsPart);
  const total = euros * 100 + cents;
  return Number.isSafeInteger(total) ? total : null;
}

export function formatCentsToEuros(cents: number): string {
  const safe = Math.max(0, Math.trunc(cents));
  const euros = Math.trunc(safe / 100);
  const remainder = safe % 100;
  return `${euros},${String(remainder).padStart(2, '0')}`;
}

/**
 * Only same-site admin paths are allowed as login return targets. Anything that
 * could escape `/admin` (absolute URL, protocol-relative URL, backslash) falls
 * back to `/admin`.
 */
export function sanitizeAdminReturnUrl(value: string | null | undefined): string {
  if (!value) {
    return '/admin';
  }
  const candidate = value.trim();
  if (
    candidate !== '/admin' &&
    !candidate.startsWith('/admin/') &&
    !candidate.startsWith('/admin?')
  ) {
    return '/admin';
  }
  const hasControlCharacter = [...candidate].some((character) => {
    const code = character.codePointAt(0) ?? 0;
    return code < 32;
  });
  if (candidate.includes('\\') || candidate.includes('//') || hasControlCharacter) {
    return '/admin';
  }
  return candidate;
}
