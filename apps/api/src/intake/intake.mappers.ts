import type {
  ItemDetail,
  ItemPhotoResponse,
  ItemSummary,
} from '@bigsale/contracts';
import type { Prisma } from '@bigsale/db';

export type ItemWithPhotos = Prisma.IntakeItemGetPayload<{
  include: { photos: true };
}>;

export type ItemWithPhotoCount = Prisma.IntakeItemGetPayload<{
  include: { _count: { select: { photos: true } } };
}>;

export function toPhotoResponse(photo: ItemWithPhotos['photos'][number]): ItemPhotoResponse {
  return {
    id: photo.id,
    sortOrder: photo.sortOrder,
    status: photo.status,
    width: photo.width,
    height: photo.height,
    errorCode: photo.errorCode,
  };
}

export function toItemDetail(item: ItemWithPhotos): ItemDetail {
  return {
    id: item.id,
    status: item.status,
    barcode: item.barcode,
    condition: item.condition,
    physicalCheck: item.physicalCheck,
    costCents: item.costCents,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
    photos: [...item.photos]
      .sort((left, right) => left.sortOrder - right.sortOrder)
      .map(toPhotoResponse),
  };
}

export function toItemSummary(item: ItemWithPhotoCount): ItemSummary {
  return {
    id: item.id,
    status: item.status,
    photoCount: item._count.photos,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
  };
}
