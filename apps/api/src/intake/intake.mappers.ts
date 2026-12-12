import type {
  ItemDetail,
  ItemPhotoResponse,
  ItemSummary,
  ItemWorkflowState,
  ProductStatus,
} from '@bigsale/contracts';
import type { Prisma } from '@bigsale/db';

/** Product fields needed to explain the human-facing state in the admin. */
export type ItemProductRef = {
  id: string;
  status: ProductStatus;
  title: string;
  publicationIssues: Prisma.JsonValue;
};

export type ItemLatestRun = {
  status: 'queued' | 'running' | 'succeeded' | 'failed';
  error: string | null;
  output: Prisma.JsonValue | null;
};

export type ItemRelations = {
  product?: ItemProductRef | null;
  experiment?: { runs: ItemLatestRun[] } | null;
};

export type ItemWithPhotos = Prisma.IntakeItemGetPayload<{
  include: { photos: true };
}> &
  ItemRelations;

export const ITEM_DETAIL_INCLUDE = {
  photos: true,
  product: {
    select: { id: true, status: true, title: true, publicationIssues: true },
  },
  experiment: {
    select: {
      runs: {
        orderBy: { createdAt: 'desc' },
        take: 1,
        select: { status: true, error: true, output: true },
      },
    },
  },
} as const satisfies Prisma.IntakeItemInclude;

export const ITEM_LIST_INCLUDE = {
  photos: {
    select: { id: true, status: true, sortOrder: true },
    orderBy: { sortOrder: 'asc' },
  },
  product: {
    select: { id: true, status: true, title: true, publicationIssues: true },
  },
  experiment: {
    select: {
      runs: {
        orderBy: { createdAt: 'desc' },
        take: 1,
        select: { status: true, error: true, output: true },
      },
    },
  },
} as const satisfies Prisma.IntakeItemInclude;

export type ItemListRow = Prisma.IntakeItemGetPayload<{
  include: typeof ITEM_LIST_INCLUDE;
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

function parsePublicationIssues(value: Prisma.JsonValue): string[] {
  return Array.isArray(value)
    ? value.filter((entry): entry is string => typeof entry === 'string')
    : [];
}

function outputTitle(value: Prisma.JsonValue | null): string | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return null;
  }
  const title = (value as Record<string, unknown>).title;
  return typeof title === 'string' && title.trim().length > 0 ? title : null;
}

function latestRun(item: ItemRelations): ItemLatestRun | undefined {
  return item.experiment?.runs[0];
}

interface Workflow {
  state: ItemWorkflowState;
  message: string;
}

/**
 * Explains the real product state to the employee. Photo processing is not
 * "ready to sell": an item is only published when a product row is published.
 */
export function itemWorkflow(item: {
  status: 'processing' | 'ready' | 'needs_attention';
  product?: ItemProductRef | null;
  experiment?: { runs: ItemLatestRun[] } | null;
  photos?: { status: 'pending' | 'ready' | 'failed' }[];
}): Workflow {
  if (item.status === 'processing') {
    return { state: 'processing', message: 'Nuotraukos apdorojamos.' };
  }
  if (item.status === 'needs_attention') {
    return {
      state: 'unpublished',
      message: 'Nepavyko apdoroti nuotraukų. Atidarykite prekę ir bandykite dar kartą.',
    };
  }

  const run = latestRun(item);
  if (run?.status === 'queued' || run?.status === 'running') {
    return { state: 'processing', message: 'AI apdoroja prekę.' };
  }

  const product = item.product;
  if (product?.status === 'published') {
    return { state: 'published', message: 'Paskelbta parduotuvėje.' };
  }
  if (product?.status === 'hidden') {
    return { state: 'unpublished', message: 'Paslėpta administratoriaus.' };
  }
  if (product?.status === 'draft') {
    const issues = parsePublicationIssues(product.publicationIssues);
    return {
      state: 'unpublished',
      message:
        issues.length > 0
          ? `Nepaskelbta: ${issues.join(' ')}`
          : 'Nepaskelbta: laukia administratoriaus sprendimo.',
    };
  }

  if (run?.status === 'failed') {
    return {
      state: 'unpublished',
      message: `AI nepavyko: ${run.error ?? 'nežinoma klaida'}`,
    };
  }
  if (run?.status === 'succeeded') {
    return {
      state: 'unpublished',
      message: 'AI rezultatas paruoštas, bet katalogo įrašas dar nesukurtas.',
    };
  }
  return { state: 'unpublished', message: 'AI dar neapdorota.' };
}

export function toItemDetail(item: ItemWithPhotos): ItemDetail {
  const workflow = itemWorkflow({
    status: item.status,
    product: item.product,
    experiment: item.experiment,
    photos: item.photos,
  });
  return {
    id: item.id,
    status: item.status,
    barcode: item.barcode,
    condition: item.condition,
    physicalCheck: item.physicalCheck,
    costCents: item.costCents,
    productId: item.product?.id ?? null,
    productStatus: item.product?.status ?? null,
    workflowState: workflow.state,
    workflowMessage: workflow.message,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
    photos: [...item.photos]
      .sort((left, right) => left.sortOrder - right.sortOrder)
      .map(toPhotoResponse),
  };
}

export function toItemSummary(item: ItemListRow): ItemSummary {
  const workflow = itemWorkflow({
    status: item.status,
    product: item.product,
    experiment: item.experiment,
    photos: item.photos,
  });
  const primaryPhoto = [...item.photos]
    .sort((left, right) => left.sortOrder - right.sortOrder)
    .find((photo) => photo.status === 'ready');
  return {
    id: item.id,
    status: item.status,
    photoCount: item.photos.length,
    title: item.product?.title ?? outputTitle(latestRun(item)?.output ?? null),
    primaryPhotoId: primaryPhoto?.id ?? null,
    productId: item.product?.id ?? null,
    productStatus: item.product?.status ?? null,
    workflowState: workflow.state,
    workflowMessage: workflow.message,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
  };
}
