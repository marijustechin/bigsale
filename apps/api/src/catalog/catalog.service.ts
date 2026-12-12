import { Inject, Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '@bigsale/db';
import {
  AiRunOutputSchema,
  buildProductFromRun,
  evaluateProductPublication,
  type AdminProductCandidate,
  type AdminProductDetail,
  type AdminProductSummary,
  type ProductStatus,
  type ProductUpdateInput,
  type StoreProductDetail,
  type StoreProductSummary,
} from '@bigsale/contracts';
import { AuditService } from '../audit/audit.service';
import type { AdminPrincipal } from '../auth/auth.types';
import { apiErrors } from '../common/api-error';
import { PrismaService } from '../database/prisma.service';
import { StorageService } from '../media/storage.service';
import {
  PRODUCT_INCLUDE,
  parseInternalNotes,
  toAdminProductDetail,
  toAdminProductSummary,
  toStoreProductDetail,
  toStoreProductSummary,
  type ProductRow,
} from './catalog.mappers';

export interface StorePhotoFile {
  stream: ReturnType<StorageService['createReadStream']>;
  mimeType: string;
  size: number;
  etag: string;
}

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: unknown }).code === 'P2002'
  );
}

@Injectable()
export class CatalogService {
  private readonly logger = new Logger(CatalogService.name);

  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(StorageService) private readonly storage: StorageService,
    @Inject(AuditService) private readonly audit: AuditService,
  ) {}

  async listStore(limit: number, q?: string): Promise<StoreProductSummary[]> {
    const search = q?.trim();
    const where: Prisma.ProductWhereInput = {
      status: 'published',
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' } },
              { description: { contains: search, mode: 'insensitive' } },
              { category: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const rows = await this.prisma.product.findMany({
      where,
      orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
      take: limit,
      include: PRODUCT_INCLUDE,
    });
    return rows.map(toStoreProductSummary);
  }

  async getStore(id: string): Promise<StoreProductDetail> {
    const row = await this.prisma.product.findFirst({
      where: { id, status: 'published' },
      include: PRODUCT_INCLUDE,
    });
    if (!row) {
      throw apiErrors.notFound();
    }
    return toStoreProductDetail(row);
  }

  async getStorePhoto(
    productId: string,
    photoId: string,
    variant: 'main' | 'thumb',
  ): Promise<StorePhotoFile> {
    const product = await this.prisma.product.findFirst({
      where: { id: productId, status: 'published' },
      select: { intakeItemId: true },
    });
    if (!product) {
      throw apiErrors.notFound();
    }

    const photo = await this.prisma.intakePhoto.findFirst({
      where: { id: photoId, itemId: product.intakeItemId, status: 'ready' },
    });
    if (!photo) {
      throw apiErrors.notFound();
    }

    const key = variant === 'main' ? photo.storageKey : photo.thumbnailKey;
    if (!key || !(await this.storage.exists(key))) {
      throw apiErrors.notFound();
    }

    return {
      stream: this.storage.createReadStream(key),
      mimeType: photo.mimeType,
      size: await this.storage.fileSize(key),
      etag: `W/"store-${variant}-${photo.checksumSha256}"`,
    };
  }

  async listAdmin(): Promise<AdminProductSummary[]> {
    const rows = await this.prisma.product.findMany({
      orderBy: { updatedAt: 'desc' },
      take: 100,
      include: PRODUCT_INCLUDE,
    });
    return rows.map(toAdminProductSummary);
  }

  async getAdmin(id: string): Promise<AdminProductDetail> {
    return toAdminProductDetail(await this.requireAdminProduct(id));
  }

  /**
   * Items that already have a successful AI run but no product yet. This is the
   * one-click fallback for runs made before BS-006.
   */
  async candidates(actor: AdminPrincipal): Promise<AdminProductCandidate[]> {
    const items = await this.prisma.intakeItem.findMany({
      where: {
        createdBy: actor.userId,
        product: { is: null },
        photos: { some: { status: 'ready' } },
        experiment: { isNot: null },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: {
        photos: { where: { status: 'ready' }, select: { id: true } },
        experiment: {
          include: {
            runs: {
              where: { status: 'succeeded' },
              orderBy: { createdAt: 'desc' },
              take: 10,
            },
          },
        },
      },
    });

    const candidates: AdminProductCandidate[] = [];
    for (const item of items) {
      const run = item.experiment?.runs.find((candidate) => candidate.output !== null);
      if (!run) {
        continue;
      }
      const parsed = AiRunOutputSchema.safeParse(run.output);
      if (!parsed.success) {
        continue;
      }
      const evaluation = evaluateProductPublication({
        output: parsed.data,
        photoCount: item.photos.length,
        intakeCondition: item.condition,
      });
      candidates.push({
        intakeItemId: item.id,
        runId: run.id,
        title: parsed.data.title,
        priceCents: parsed.data.priceSuggestion?.amountCents ?? null,
        photoCount: item.photos.length,
        createdAt: item.createdAt.toISOString(),
        publishable: evaluation.publishable,
        issues: evaluation.issues,
      });
    }
    return candidates;
  }

  /**
   * Creates the product from the newest successful AI run of one intake item.
   * Idempotent by `intakeItemId`: an existing product is returned untouched.
   */
  async publishFromIntake(
    actor: AdminPrincipal,
    intakeItemId: string,
    requestId: string,
  ): Promise<AdminProductDetail> {
    const intake = await this.prisma.intakeItem.findFirst({
      where: { id: intakeItemId, createdBy: actor.userId },
      include: {
        product: { select: { id: true } },
        photos: { where: { status: 'ready' }, select: { id: true } },
        experiment: {
          include: {
            runs: {
              where: { status: 'succeeded' },
              orderBy: { createdAt: 'desc' },
              take: 10,
            },
          },
        },
      },
    });
    if (!intake) {
      throw apiErrors.notFound();
    }
    if (intake.product) {
      return this.getAdmin(intake.product.id);
    }

    const run = intake.experiment?.runs.find((candidate) => candidate.output !== null);
    if (!run) {
      throw apiErrors.catalogSourceNotFound();
    }
    const parsed = AiRunOutputSchema.safeParse(run.output);
    if (!parsed.success) {
      throw apiErrors.catalogSourceNotFound();
    }

    const built = buildProductFromRun({
      output: parsed.data,
      intakeCondition: intake.condition,
      photoCount: intake.photos.length,
      run: {
        runId: run.id,
        provider: run.provider,
        modelId: run.modelId,
        promptVersion: run.promptVersion,
        durationMs: run.durationMs,
        costMicroUsd: run.costMicroUsd,
      },
    });

    try {
      const created = await this.prisma.product.create({
        data: {
          intakeItemId: intake.id,
          runId: run.id,
          status: built.status,
          title: built.title,
          description: built.description,
          category: built.category,
          condition: built.condition,
          conditionNote: built.conditionNote,
          priceCents: built.priceCents,
          attributes: built.attributes as unknown as Prisma.InputJsonValue,
          internalNotes: built.internalNotes as unknown as Prisma.InputJsonValue,
          publicationIssues: built.publicationIssues as unknown as Prisma.InputJsonValue,
          publishedAt: built.publishedAt ? new Date(built.publishedAt) : null,
        },
        include: PRODUCT_INCLUDE,
      });

      await this.audit.log({
        actorId: actor.userId,
        action: built.status === 'published' ? 'catalog.product_published' : 'catalog.product_drafted',
        entityType: 'product',
        entityId: created.id,
        requestId,
        metadata: {
          intakeItemId: intake.id,
          runId: run.id,
          issues: built.publicationIssues,
        },
      });

      return toAdminProductDetail(created);
    } catch (error: unknown) {
      if (isUniqueViolation(error)) {
        const existing = await this.prisma.product.findUnique({
          where: { intakeItemId: intake.id },
          select: { id: true },
        });
        if (existing) {
          return this.getAdmin(existing.id);
        }
      }
      throw error;
    }
  }

  async updateAdmin(
    actor: AdminPrincipal,
    id: string,
    input: ProductUpdateInput,
    requestId: string,
  ): Promise<AdminProductDetail> {
    const existing = await this.prisma.product.findUnique({ where: { id } });
    if (!existing) {
      throw apiErrors.notFound();
    }
    if (existing.status === 'published' && input.priceCents <= 0) {
      throw apiErrors.validation({
        priceCents: 'Paskelbtos prekės kaina turi būti didesnė už 0.',
      });
    }

    const updated = await this.prisma.product.update({
      where: { id },
      data: {
        title: input.title,
        description: input.description,
        category: input.category,
        condition: input.condition,
        conditionNote: input.conditionNote,
        priceCents: input.priceCents,
        attributes: input.attributes as unknown as Prisma.InputJsonValue,
        manuallyEditedAt: new Date(),
      },
      include: PRODUCT_INCLUDE,
    });

    await this.audit.log({
      actorId: actor.userId,
      action: 'catalog.product_updated',
      entityType: 'product',
      entityId: id,
      requestId,
      metadata: { status: updated.status },
    });

    return toAdminProductDetail(updated);
  }

  /**
   * Admin visibility switch. Publishing re-checks the buyer-facing essentials;
   * safety flags are never overridable from the catalog UI.
   */
  async setStatus(
    actor: AdminPrincipal,
    id: string,
    status: ProductStatus,
    requestId: string,
  ): Promise<AdminProductDetail> {
    const existing = await this.prisma.product.findUnique({
      where: { id },
      include: PRODUCT_INCLUDE,
    });
    if (!existing) {
      throw apiErrors.notFound();
    }

    if (status === 'published') {
      const issues = this.manualPublicationIssues(existing);
      if (issues.length > 0) {
        throw apiErrors.productNotPublishable(issues);
      }
    }

    const now = new Date();
    const updated = await this.prisma.product.update({
      where: { id },
      data: {
        status,
        publishedAt:
          status === 'published' ? (existing.publishedAt ?? now) : existing.publishedAt,
        hiddenAt: status === 'hidden' ? now : null,
      },
      include: PRODUCT_INCLUDE,
    });

    await this.audit.log({
      actorId: actor.userId,
      action:
        status === 'published'
          ? 'catalog.product_published'
          : status === 'hidden'
            ? 'catalog.product_hidden'
            : 'catalog.product_unpublished',
      entityType: 'product',
      entityId: id,
      requestId,
      metadata: { from: existing.status, to: status },
    });

    return toAdminProductDetail(updated);
  }

  private manualPublicationIssues(row: ProductRow): string[] {
    const issues: string[] = [];
    if (!row.title.trim()) {
      issues.push('Trūksta pavadinimo.');
    }
    if (!row.description.trim()) {
      issues.push('Trūksta aprašymo.');
    }
    if (!row.category.trim()) {
      issues.push('Trūksta kategorijos.');
    }
    if (row.priceCents <= 0) {
      issues.push('Kaina turi būti didesnė už 0.');
    }
    if (row.intakeItem.photos.length === 0) {
      issues.push('Trūksta nuotraukos.');
    }
    if (!row.condition && !row.conditionNote) {
      issues.push('Trūksta būklės.');
    }
    const safetyFlags = parseInternalNotes(row.internalNotes).safetyFlags;
    if (safetyFlags.length > 0) {
      issues.push(`Saugos abejonė: ${safetyFlags.join('; ')}`);
    }
    return issues;
  }

  private async requireAdminProduct(id: string): Promise<ProductRow> {
    const row = await this.prisma.product.findUnique({
      where: { id },
      include: PRODUCT_INCLUDE,
    });
    if (!row) {
      throw apiErrors.notFound();
    }
    return row;
  }
}
