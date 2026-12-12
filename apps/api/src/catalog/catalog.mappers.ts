import type { Prisma } from '@bigsale/db';
import {
  AdminProductDetailSchema,
  AdminProductSummarySchema,
  ProductAttributeSchema,
  ProductInternalNotesSchema,
  StoreProductDetailSchema,
  StoreProductSummarySchema,
  type AdminProductDetail,
  type AdminProductSummary,
  type ProductAttribute,
  type ProductInternalNotes,
  type ProductPhoto,
  type StoreProductDetail,
  type StoreProductSummary,
} from '@bigsale/contracts';

export const PRODUCT_PHOTOS = {
  where: { status: 'ready' },
  orderBy: { sortOrder: 'asc' },
} as const satisfies Prisma.IntakePhotoFindManyArgs;

export const PRODUCT_INCLUDE = {
  intakeItem: {
    include: {
      photos: PRODUCT_PHOTOS,
    },
  },
} as const satisfies Prisma.ProductInclude;

export type ProductRow = Prisma.ProductGetPayload<{ include: typeof PRODUCT_INCLUDE }>;

function toIso(value: Date | null): string | null {
  return value ? value.toISOString() : null;
}

function toPhotos(row: ProductRow): ProductPhoto[] {
  return row.intakeItem.photos.map((photo) => ({
    id: photo.id,
    sortOrder: photo.sortOrder,
    width: photo.width,
    height: photo.height,
  }));
}

export function toStoreProductSummary(row: ProductRow): StoreProductSummary {
  const photos = toPhotos(row);
  return StoreProductSummarySchema.parse({
    id: row.id,
    title: row.title,
    category: row.category,
    priceCents: row.priceCents,
    condition: row.condition,
    conditionNote: row.conditionNote,
    photoCount: photos.length,
    primaryPhotoId: photos[0]?.id ?? null,
    publishedAt: toIso(row.publishedAt) ?? row.createdAt.toISOString(),
  });
}

export function toStoreProductDetail(row: ProductRow): StoreProductDetail {
  return StoreProductDetailSchema.parse({
    ...toStoreProductSummary(row),
    description: row.description,
    attributes: parseAttributes(row.attributes),
    photos: toPhotos(row),
    safetyWarnings: parseInternalNotes(row.internalNotes).safetyFlags,
  });
}

export function parseAttributes(value: Prisma.JsonValue): ProductAttribute[] {
  const parsed = ProductAttributeSchema.array().safeParse(value);
  return parsed.success ? parsed.data : [];
}

export function parseInternalNotes(value: Prisma.JsonValue): ProductInternalNotes {
  const parsed = ProductInternalNotesSchema.safeParse(value);
  return parsed.success ? parsed.data : ProductInternalNotesSchema.parse({});
}

export function parsePublicationIssues(value: Prisma.JsonValue): string[] {
  return parseStringArray(value);
}

function parseStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter((item): item is string => typeof item === 'string');
}

export function toAdminProductSummary(row: ProductRow): AdminProductSummary {
  return AdminProductSummarySchema.parse({
    id: row.id,
    intakeItemId: row.intakeItemId,
    runId: row.runId,
    status: row.status,
    title: row.title,
    priceCents: row.priceCents,
    category: row.category,
    condition: row.condition,
    photoCount: row.intakeItem.photos.length,
    publicationIssues: parsePublicationIssues(row.publicationIssues),
    publishedAt: toIso(row.publishedAt),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  });
}

export function toAdminProductDetail(row: ProductRow): AdminProductDetail {
  return AdminProductDetailSchema.parse({
    ...toAdminProductSummary(row),
    description: row.description,
    conditionNote: row.conditionNote,
    attributes: parseAttributes(row.attributes),
    photos: toPhotos(row),
    internalNotes: parseInternalNotes(row.internalNotes),
  });
}
