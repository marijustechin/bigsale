import { randomUUID } from 'node:crypto';
import type { Readable } from 'node:stream';
import { Inject, Injectable, Logger } from '@nestjs/common';
import type { FastifyRequest } from 'fastify';
import type {
  CreateItemResponse,
  ItemDetail,
  ItemsListResponse,
  PhotoVariant,
  RetryItemResponse,
} from '@bigsale/contracts';
import { AuditService } from '../audit/audit.service';
import type { AdminPrincipal } from '../auth/auth.types';
import { apiErrors } from '../common/api-error';
import { PrismaService } from '../database/prisma.service';
import { QueueService, type AppQueue } from '../queue/queue.service';
import { StorageService } from '../media/storage.service';
import { parseItemFields, UploadService } from '../media/upload.service';
import { toItemDetail, toItemSummary, type ItemWithPhotos } from './intake.mappers';

export interface PhotoFile {
  stream: Readable;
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
export class IntakeService {
  private readonly logger = new Logger(IntakeService.name);

  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(UploadService) private readonly uploads: UploadService,
    @Inject(StorageService) private readonly storage: StorageService,
    @Inject(QueueService) private readonly queue: AppQueue,
    @Inject(AuditService) private readonly audit: AuditService,
  ) {}

  async create(
    actor: AdminPrincipal,
    idempotencyKey: string,
    requestId: string,
    request: FastifyRequest,
  ): Promise<CreateItemResponse> {
    const existing = await this.findByIdempotency(actor.userId, idempotencyKey);
    if (existing) {
      await this.uploads.discardRequest(request);
      return { ...toItemDetail(existing), deduplicated: true };
    }

    const staged = await this.uploads.receive(request);
    const movedKeys: string[] = [];

    try {
      const fields = parseItemFields(staged.fields);
      const itemId = randomUUID();
      const plannedPhotos = staged.files.map((file, index) => ({
        id: randomUUID(),
        file,
        sortOrder: index,
      }));

      for (const photo of plannedPhotos) {
        const key = this.storage.finalKey(itemId, photo.id, photo.file.extension);
        await this.storage.moveIntoPlace(photo.file.tempPath, key);
        movedKeys.push(key);
      }

      let created: ItemWithPhotos;
      try {
        // A cold Prisma engine may need more than the 2 s default to acquire
        // its first connection; the write itself stays atomic either way.
        created = await this.prisma.$transaction(
          async (tx) => {
            await tx.intakeItem.create({
              data: {
                id: itemId,
                createdBy: actor.userId,
                clientRequestId: idempotencyKey,
                status: 'processing',
                barcode: fields.barcode,
                condition: fields.condition,
                physicalCheck: fields.physicalCheck,
                costCents: fields.costCents,
              },
            });
            await tx.intakePhoto.createMany({
              data: plannedPhotos.map((photo) => ({
                id: photo.id,
                itemId,
                storageKey: this.storage.finalKey(itemId, photo.id, photo.file.extension),
                mimeType: photo.file.mimeType,
                bytes: photo.file.bytes,
                width: photo.file.width,
                height: photo.file.height,
                checksumSha256: photo.file.checksumSha256,
                sortOrder: photo.sortOrder,
                status: 'pending',
              })),
            });
            return tx.intakeItem.findUniqueOrThrow({
              where: { id: itemId },
              include: { photos: { orderBy: { sortOrder: 'asc' } } },
            });
          },
          { maxWait: 10_000, timeout: 15_000 },
        );
      } catch (error: unknown) {
        if (isUniqueViolation(error)) {
          const raced = await this.findByIdempotency(actor.userId, idempotencyKey);
          if (raced) {
            await this.cleanupKeys(movedKeys);
            return { ...toItemDetail(raced), deduplicated: true };
          }
        }
        throw error;
      }

      let enqueued = true;
      try {
        await this.queue.sendMediaProcess(created.id, requestId);
      } catch (error: unknown) {
        enqueued = false;
        this.logger.error(
          `media.process enqueue failed itemId=${created.id} requestId=${requestId}: ${
            error instanceof Error ? error.message : 'unknown error'
          }`,
        );
        await this.prisma.intakeItem.update({
          where: { id: created.id },
          data: { status: 'needs_attention' },
        });
        await this.audit.log({
          actorId: actor.userId,
          action: 'intake.processing_enqueue_failed',
          entityType: 'intake_item',
          entityId: created.id,
          requestId,
        });
      }

      await this.audit.log({
        actorId: actor.userId,
        action: 'intake.item_created',
        entityType: 'intake_item',
        entityId: created.id,
        requestId,
        metadata: { photoCount: plannedPhotos.length, enqueued },
      });

      return {
        ...toItemDetail({
          ...created,
          status: enqueued ? created.status : 'needs_attention',
        }),
        deduplicated: false,
      };
    } catch (error: unknown) {
      await this.cleanupKeys(movedKeys);
      throw error;
    } finally {
      await staged.discard();
    }
  }

  async list(actor: AdminPrincipal, limit: number): Promise<ItemsListResponse> {
    const items = await this.prisma.intakeItem.findMany({
      where: { createdBy: actor.userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: { _count: { select: { photos: true } } },
    });
    return { items: items.map(toItemSummary) };
  }

  async get(actor: AdminPrincipal, id: string): Promise<ItemDetail> {
    const item = await this.findOwned(actor.userId, id);
    if (!item) {
      throw apiErrors.notFound();
    }
    return toItemDetail(item);
  }

  async retry(actor: AdminPrincipal, id: string, requestId: string): Promise<RetryItemResponse> {
    const item = await this.findOwned(actor.userId, id);
    if (!item) {
      throw apiErrors.notFound();
    }
    if (item.status === 'ready' && item.photos.every((photo) => photo.status === 'ready')) {
      return { id, status: 'ready' };
    }

    await this.prisma.$transaction([
      this.prisma.intakePhoto.updateMany({
        where: { itemId: id, status: 'failed' },
        data: { status: 'pending', errorCode: null },
      }),
      this.prisma.intakeItem.update({
        where: { id },
        data: { status: 'processing' },
      }),
    ]);

    try {
      await this.queue.sendMediaProcess(id, requestId);
    } catch (error: unknown) {
      this.logger.error(
        `media.process retry enqueue failed itemId=${id} requestId=${requestId}: ${
          error instanceof Error ? error.message : 'unknown error'
        }`,
      );
      await this.prisma.intakeItem.update({
        where: { id },
        data: { status: 'needs_attention' },
      });
      throw apiErrors.processingFailed();
    }

    await this.audit.log({
      actorId: actor.userId,
      action: 'intake.retry',
      entityType: 'intake_item',
      entityId: id,
      requestId,
    });

    return { id, status: 'processing' };
  }

  async getPhotoFile(
    actor: AdminPrincipal,
    id: string,
    photoId: string,
    variant: PhotoVariant,
  ): Promise<PhotoFile> {
    const photo = await this.prisma.intakePhoto.findFirst({
      where: {
        id: photoId,
        itemId: id,
        item: { createdBy: actor.userId },
      },
    });
    if (!photo || photo.status !== 'ready') {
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
      etag: `W/"${variant}-${photo.checksumSha256}"`,
    };
  }

  private async findByIdempotency(
    createdBy: string,
    clientRequestId: string,
  ): Promise<ItemWithPhotos | null> {
    return this.prisma.intakeItem.findUnique({
      where: { createdBy_clientRequestId: { createdBy, clientRequestId } },
      include: { photos: { orderBy: { sortOrder: 'asc' } } },
    });
  }

  private async findOwned(createdBy: string, id: string): Promise<ItemWithPhotos | null> {
    return this.prisma.intakeItem.findFirst({
      where: { id, createdBy },
      include: { photos: { orderBy: { sortOrder: 'asc' } } },
    });
  }

  private async cleanupKeys(keys: string[]): Promise<void> {
    for (const key of keys) {
      try {
        await this.storage.removeKey(key);
      } catch {
        this.logger.warn(`Failed to remove orphan upload key=${key}`);
      }
    }
  }
}
