import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import sharp from 'sharp';
import { MediaProcessorService } from '../src/media/media-processor.service';
import type { AutoIntakeService } from '../src/experiment/auto-intake.service';
import {
  createAdmin,
  createWorkerTestContext,
  resetWorkerDatabase,
  type WorkerTestContext,
} from './helpers/test-context';

let context: WorkerTestContext;
let processor: MediaProcessorService;

async function makeJpeg(width = 1200, height = 900, seed = 1): Promise<Buffer> {
  return sharp({
    create: {
      width,
      height,
      channels: 3,
      background: { r: (seed * 37) % 256, g: (seed * 71) % 256, b: (seed * 113) % 256 },
    },
  })
    .jpeg({ quality: 85 })
    .toBuffer();
}

async function countFiles(directory: string): Promise<number> {
  let total = 0;
  let entries;
  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch {
    return 0;
  }
  for (const entry of entries) {
    total += entry.isDirectory()
      ? await countFiles(join(directory, entry.name))
      : 1;
  }
  return total;
}

interface CreatedPhoto {
  itemId: string;
  photoId: string;
  originalKey: string;
}

async function createItemWithPhoto(
  data: Buffer,
  options: { mimeType?: string; extension?: string; status?: 'pending' | 'failed' | 'ready' } = {},
): Promise<CreatedPhoto> {
  const adminId = await createAdmin(context.prisma);
  const item = await context.prisma.intakeItem.create({
    data: {
      createdBy: adminId,
      clientRequestId: randomUUID(),
      status: 'processing',
    },
  });
  const photoId = randomUUID();
  const extension = options.extension ?? 'jpg';
  const originalKey = `items/${item.id}/${photoId}/original.${extension}`;
  const absolute = join(context.uploadDir, originalKey);
  await mkdir(dirname(absolute), { recursive: true });
  await writeFile(absolute, data);

  await context.prisma.intakePhoto.create({
    data: {
      id: photoId,
      itemId: item.id,
      storageKey: originalKey,
      mimeType: options.mimeType ?? 'image/jpeg',
      bytes: data.length,
      checksumSha256: createHash('sha256').update(data).digest('hex'),
      sortOrder: 0,
      status: options.status ?? 'pending',
    },
  });

  return { itemId: item.id, photoId, originalKey };
}

beforeAll(async () => {
  context = await createWorkerTestContext();
  processor = new MediaProcessorService(context.prisma, context.env, {
    maybeProcess: async () => undefined,
  } as unknown as AutoIntakeService);
});

afterAll(async () => {
  await context.prisma.$disconnect();
});

// The test database is shared between files: start every test from a clean
// state instead of relying on whichever file ran before.
beforeEach(async () => {
  await resetWorkerDatabase(context.prisma);
});

afterEach(async () => {
  await resetWorkerDatabase(context.prisma);
  await rm(join(context.uploadDir, 'items'), { recursive: true, force: true });
  await mkdir(join(context.uploadDir, 'items'), { recursive: true });
});

describe('MediaProcessorService', () => {
  it('apdoroja nuotrauką, atnaujina būsenas ir ištrina originalą', async () => {
    const created = await createItemWithPhoto(await makeJpeg(1600, 1200, 3));

    await processor.processItem(created.itemId, 'request-1');

    const photo = await context.prisma.intakePhoto.findUniqueOrThrow({
      where: { id: created.photoId },
    });
    expect(photo.status).toBe('ready');
    expect(photo.errorCode).toBeNull();
    expect(photo.width).toBe(1600);
    expect(photo.height).toBe(1200);
    expect(photo.storageKey).toMatch(/main\.jpg$/);
    expect(photo.thumbnailKey).toMatch(/thumb\.jpg$/);
    expect(photo.storageKey).not.toBe(created.originalKey);

    const item = await context.prisma.intakeItem.findUniqueOrThrow({
      where: { id: created.itemId },
    });
    expect(item.status).toBe('ready');

    expect(await countFiles(join(context.uploadDir, 'items'))).toBe(2);
    expect(await context.prisma.auditLog.count({ where: { action: 'intake.processing_completed' } })).toBe(1);
  });

  it('vienos nuotraukos klaida nestabdo kitos ir pažymi item needs_attention', async () => {
    const created = await createItemWithPhoto(await makeJpeg(1200, 900, 4));

    const badPhotoId = randomUUID();
    const badKey = `items/${created.itemId}/${badPhotoId}/original.jpg`;
    const badPath = join(context.uploadDir, badKey);
    await mkdir(dirname(badPath), { recursive: true });
    await writeFile(badPath, Buffer.from('sugadintas failas'));
    await context.prisma.intakePhoto.create({
      data: {
        id: badPhotoId,
        itemId: created.itemId,
        storageKey: badKey,
        mimeType: 'image/jpeg',
        bytes: 15,
        checksumSha256: createHash('sha256').update('sugadintas failas').digest('hex'),
        sortOrder: 1,
        status: 'pending',
      },
    });

    await processor.processItem(created.itemId, 'request-2');

    const good = await context.prisma.intakePhoto.findUniqueOrThrow({
      where: { id: created.photoId },
    });
    const bad = await context.prisma.intakePhoto.findUniqueOrThrow({ where: { id: badPhotoId } });
    expect(good.status).toBe('ready');
    expect(bad.status).toBe('failed');
    expect(bad.errorCode).toBe('PROCESSING_FAILED');

    const item = await context.prisma.intakeItem.findUniqueOrThrow({
      where: { id: created.itemId },
    });
    expect(item.status).toBe('needs_attention');
  });

  it('pakartotinis job\'as neapdoroja jau ready nuotraukų ir nekuria dublikatų', async () => {
    const created = await createItemWithPhoto(await makeJpeg(1000, 800, 5));
    await processor.processItem(created.itemId, 'request-3');
    const filesAfterFirst = await countFiles(join(context.uploadDir, 'items'));

    await processor.processItem(created.itemId, 'request-3');

    expect(await context.prisma.intakePhoto.count()).toBe(1);
    expect(await countFiles(join(context.uploadDir, 'items'))).toBe(filesAfterFirst);
    const photo = await context.prisma.intakePhoto.findUniqueOrThrow({
      where: { id: created.photoId },
    });
    expect(photo.status).toBe('ready');
    const item = await context.prisma.intakeItem.findUniqueOrThrow({
      where: { id: created.itemId },
    });
    expect(item.status).toBe('ready');
  });

  it('retry po pataisymo apdoroja anksčiau nepavykusią nuotrauką', async () => {
    const created = await createItemWithPhoto(Buffer.from('blogas'), { status: 'failed' });
    await processor.processItem(created.itemId, 'request-4');

    let photo = await context.prisma.intakePhoto.findUniqueOrThrow({
      where: { id: created.photoId },
    });
    expect(photo.status).toBe('failed');

    await writeFile(join(context.uploadDir, created.originalKey), await makeJpeg(900, 700, 6));
    await context.prisma.intakePhoto.update({
      where: { id: created.photoId },
      data: { status: 'pending', errorCode: null },
    });

    await processor.processItem(created.itemId, 'request-5');

    photo = await context.prisma.intakePhoto.findUniqueOrThrow({
      where: { id: created.photoId },
    });
    expect(photo.status).toBe('ready');
    const item = await context.prisma.intakeItem.findUniqueOrThrow({
      where: { id: created.itemId },
    });
    expect(item.status).toBe('ready');
  });

  it('nežinomas item\'as nešauna klaidos', async () => {
    await expect(
      processor.processItem('00000000-0000-4000-8000-000000000000', 'request-6'),
    ).resolves.toBeUndefined();
  });

  it('kelio traversal raktas pažymimas kaip klaida, ne išeinama iš UPLOAD_DIR', async () => {
    const adminId = await createAdmin(context.prisma);
    const item = await context.prisma.intakeItem.create({
      data: { createdBy: adminId, clientRequestId: randomUUID(), status: 'processing' },
    });
    await context.prisma.intakePhoto.create({
      data: {
        itemId: item.id,
        storageKey: '../escape.jpg',
        mimeType: 'image/jpeg',
        bytes: 10,
        checksumSha256: createHash('sha256').update('x').digest('hex'),
        sortOrder: 0,
        status: 'pending',
      },
    });

    await processor.processItem(item.id, 'request-7');

    const photos = await context.prisma.intakePhoto.findMany({ where: { itemId: item.id } });
    expect(photos[0]?.status).toBe('failed');
    const stored = await context.prisma.intakeItem.findUniqueOrThrow({ where: { id: item.id } });
    expect(stored.status).toBe('needs_attention');
  });
});
