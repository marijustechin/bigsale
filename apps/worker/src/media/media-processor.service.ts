import { rm } from 'node:fs/promises';
import { dirname, join, relative, sep } from 'node:path';
import { Inject, Injectable, Logger } from '@nestjs/common';
import type { WorkerEnv } from '@bigsale/config';
import { PrismaService } from '../prisma.service';
import { WORKER_CONFIG } from '../config';
import { resolveUploadPath } from '../storage';
import { AutoIntakeService } from '../experiment/auto-intake.service';
import {
  EXTENSION_BY_FORMAT,
  THUMB_MAX_SIDE,
  MAIN_MAX_SIDE,
  formatFromMimeType,
  processPhotoFile,
} from './photo-processor';

type IntakePhoto = {
  id: string;
  itemId: string;
  storageKey: string;
  thumbnailKey: string | null;
  mimeType: string;
  status: 'pending' | 'ready' | 'failed';
};

@Injectable()
export class MediaProcessorService {
  private readonly logger = new Logger(MediaProcessorService.name);
  private readonly baseDir: string;

  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(WORKER_CONFIG) env: WorkerEnv,
    @Inject(AutoIntakeService) private readonly autoIntake: AutoIntakeService,
  ) {
    this.baseDir = env.UPLOAD_DIR;
  }

  /**
   * Processes every pending photo of one item. Photo failures are isolated:
   * one bad file marks the item `needs_attention` while the others become
   * `ready`. Re-running the job skips already processed photos.
   */
  async processItem(itemId: string, requestId: string): Promise<void> {
    const item = await this.prisma.intakeItem.findUnique({
      where: { id: itemId },
      include: { photos: { orderBy: { sortOrder: 'asc' } } },
    });
    if (!item) {
      this.logger.warn(`media.process item not found itemId=${itemId} requestId=${requestId}`);
      return;
    }

    let failedPhotos = 0;
    for (const photo of item.photos) {
      if (photo.status === 'ready') {
        continue;
      }
      try {
        await this.processPhoto(photo);
      } catch (error: unknown) {
        failedPhotos += 1;
        this.logger.error(
          `media.process photo failed itemId=${itemId} photoId=${photo.id} requestId=${requestId}: ${
            error instanceof Error ? error.message : 'unknown error'
          }`,
        );
        await this.prisma.intakePhoto.update({
          where: { id: photo.id },
          data: { status: 'failed', errorCode: 'PROCESSING_FAILED' },
        });
      }
    }

    const photos = await this.prisma.intakePhoto.findMany({
      where: { itemId },
      select: { status: true },
    });
    const hasFailed = photos.some((photo) => photo.status === 'failed');
    const hasPending = photos.some((photo) => photo.status === 'pending');
    const status = hasFailed ? 'needs_attention' : hasPending ? 'processing' : 'ready';

    await this.prisma.intakeItem.update({ where: { id: itemId }, data: { status } });
    await this.prisma.auditLog
      .create({
        data: {
          action: 'intake.processing_completed',
          entityType: 'intake_item',
          entityId: itemId,
          requestId,
          metadata: {
            status,
            photoCount: photos.length,
            failedPhotos,
            maxSide: MAIN_MAX_SIDE,
            thumbSide: THUMB_MAX_SIDE,
          },
        },
      })
      .catch((error: unknown) => {
        this.logger.warn(
          `media.process audit failed itemId=${itemId}: ${
            error instanceof Error ? error.message : 'unknown error'
          }`,
        );
      });

    this.logger.log(
      `media.process done itemId=${itemId} status=${status} photos=${photos.length} failed=${failedPhotos} requestId=${requestId}`,
    );

    if (status === 'ready') {
      try {
        await this.autoIntake.maybeProcess(itemId, requestId);
      } catch (error: unknown) {
        // Auto intake has its own error handling; media processing must still
        // be considered successful so one item cannot block the flow.
        this.logger.error(
          `auto intake call failed itemId=${itemId} requestId=${requestId}: ${
            error instanceof Error ? error.message : 'unknown error'
          }`,
        );
      }
    }
  }

  private async processPhoto(photo: IntakePhoto): Promise<void> {
    const format = formatFromMimeType(photo.mimeType);
    if (!format) {
      throw new Error(`Unsupported mime type ${photo.mimeType}`);
    }

    const originalPath = resolveUploadPath(this.baseDir, photo.storageKey);
    const outputDir = dirname(originalPath);
    const extension = EXTENSION_BY_FORMAT[format];
    const mainPath = join(outputDir, `main.${extension}`);
    const thumbPath = join(outputDir, `thumb.${extension}`);

    const processed = await processPhotoFile({
      inputPath: originalPath,
      mainPath,
      thumbPath,
      format,
    });

    await this.prisma.intakePhoto.update({
      where: { id: photo.id },
      data: {
        storageKey: this.toStorageKey(mainPath),
        thumbnailKey: this.toStorageKey(thumbPath),
        width: processed.width,
        height: processed.height,
        status: 'ready',
        errorCode: null,
      },
    });

    if (originalPath !== mainPath) {
      await rm(originalPath, { force: true }).catch(() => undefined);
    }
  }

  private toStorageKey(absolutePath: string): string {
    return relative(this.baseDir, absolutePath).split(sep).join('/');
  }
}
