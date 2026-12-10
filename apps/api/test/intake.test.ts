import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import sharp from 'sharp';
import {
  ErrorResponseSchema,
  ItemDetailSchema,
  ItemsListResponseSchema,
  type CreateItemResponse,
} from '@bigsale/contracts';
import {
  TEST_ORIGIN,
  createTestContext,
  login,
  resetDatabase,
  seedAdmin,
  uploadItem,
  type TestContext,
} from './helpers/test-app';

let context: TestContext;
let cookie: string;

async function makeJpeg(width = 800, height = 600, seed = 1): Promise<Buffer> {
  return sharp({
    create: {
      width,
      height,
      channels: 3,
      background: {
        r: (seed * 37) % 256,
        g: (seed * 71) % 256,
        b: (seed * 113) % 256,
      },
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
    if (entry.isDirectory()) {
      total += await countFiles(join(directory, entry.name));
    } else {
      total += 1;
    }
  }
  return total;
}

function responseJson<T>(response: { json: () => unknown }): T {
  return response.json() as T;
}

beforeAll(async () => {
  context = await createTestContext();
});

afterAll(async () => {
  await context.app.close();
});

beforeEach(async () => {
  await resetDatabase(context.prisma);
  await seedAdmin(context.prisma);
  await rm(join(context.uploadDir, 'items'), { recursive: true, force: true });
  await rm(join(context.uploadDir, 'tmp'), { recursive: true, force: true });
  await mkdir(join(context.uploadDir, 'items'), { recursive: true });
  await mkdir(join(context.uploadDir, 'tmp'), { recursive: true });
  context.queue.sends.length = 0;
  context.queue.failNext = false;
  cookie = await login(context.app);
});

describe('POST /api/admin/items – sėkmės kelias', () => {
  it('įkelia vieną nuotrauką be papildomų laukų, sukuria DB įrašus ir job\'ą', async () => {
    const photo = await makeJpeg();
    const response = await uploadItem(context.app, { cookie, photos: [photo] });
    expect(response.statusCode).toBe(201);

    const body = responseJson<CreateItemResponse>(response);
    expect(body.status).toBe('processing');
    expect(body.deduplicated).toBe(false);
    expect(body.photos).toHaveLength(1);
    expect(body.photos[0]?.status).toBe('pending');
    expect(body.photos[0]?.sortOrder).toBe(0);
    expect(body.barcode).toBeNull();
    expect(body.condition).toBeNull();
    expect(body.physicalCheck).toBeNull();
    expect(body.costCents).toBeNull();

    const stored = await context.prisma.intakeItem.findUniqueOrThrow({
      where: { id: body.id },
      include: { photos: true },
    });
    expect(stored.status).toBe('processing');
    expect(stored.photos).toHaveLength(1);
    const storedPhoto = stored.photos[0];
    if (!storedPhoto) {
      throw new Error('photo missing');
    }
    expect(storedPhoto.checksumSha256).toBe(createHash('sha256').update(photo).digest('hex'));

    const file = await readFile(join(context.uploadDir, storedPhoto.storageKey));
    expect(file.length).toBe(photo.length);
    expect(await countFiles(join(context.uploadDir, 'tmp'))).toBe(0);
    expect(context.queue.sends).toEqual([{ itemId: body.id, requestId: expect.any(String) }]);

    const audit = await context.prisma.auditLog.findFirst({
      where: { action: 'intake.item_created', entityId: body.id },
    });
    expect(audit).not.toBeNull();
  });

  it('išsaugo barkodą, būklę, fizinio patikrinimo pastabą ir savikainą centais', async () => {
    const response = await uploadItem(context.app, {
      cookie,
      photos: [await makeJpeg()],
      fields: {
        barcode: '4770123456789',
        condition: 'good',
        physicalCheck: 'Įbrėžimas ant dangčio',
        costCents: '1250',
      },
    });

    expect(response.statusCode).toBe(201);
    const body = responseJson<CreateItemResponse>(response);
    expect(body.barcode).toBe('4770123456789');
    expect(body.condition).toBe('good');
    expect(body.physicalCheck).toBe('Įbrėžimas ant dangčio');
    expect(body.costCents).toBe(1250);
  });

  it('išsaugo nuotraukų eiliškumą ir pirmą pažymi kaip 0', async () => {
    const photos = [await makeJpeg(800, 600, 1), await makeJpeg(640, 480, 2), await makeJpeg(500, 520, 3)];
    const response = await uploadItem(context.app, { cookie, photos });
    expect(response.statusCode).toBe(201);

    const body = responseJson<CreateItemResponse>(response);
    expect(body.photos.map((photo) => photo.sortOrder)).toEqual([0, 1, 2]);

    const stored = await context.prisma.intakePhoto.findMany({
      where: { itemId: body.id },
      orderBy: { sortOrder: 'asc' },
    });
    expect(stored.map((photo) => photo.checksumSha256)).toEqual(
      photos.map((photo) => createHash('sha256').update(photo).digest('hex')),
    );
  });
});

describe('POST /api/admin/items – idempotencija', () => {
  it('pakartotinis prašymas su tuo pačiu raktu grąžina tą patį item\'ą be naujų failų', async () => {
    const key = '3f2b8a1e-6c4d-4f0a-9b2e-1a2b3c4d5e6f';
    const first = await uploadItem(context.app, {
      cookie,
      photos: [await makeJpeg(800, 600, 10)],
      idempotencyKey: key,
    });
    expect(first.statusCode).toBe(201);
    const firstBody = responseJson<CreateItemResponse>(first);

    const filesAfterFirst = await countFiles(join(context.uploadDir, 'items'));

    const second = await uploadItem(context.app, {
      cookie,
      photos: [await makeJpeg(800, 600, 11)],
      idempotencyKey: key,
      fields: { barcode: 'kitoks' },
    });
    expect(second.statusCode).toBe(200);
    const secondBody = responseJson<CreateItemResponse>(second);
    expect(secondBody.id).toBe(firstBody.id);
    expect(secondBody.deduplicated).toBe(true);

    expect(await context.prisma.intakeItem.count()).toBe(1);
    expect(await context.prisma.intakePhoto.count()).toBe(1);
    expect(await countFiles(join(context.uploadDir, 'items'))).toBe(filesAfterFirst);
    expect(context.queue.sends).toHaveLength(1);
  });

  it('trūkstamas Idempotency-Key → IDEMPOTENCY_KEY_REQUIRED', async () => {
    const response = await context.app.inject({
      method: 'POST',
      url: '/api/admin/items',
      headers: { cookie, origin: TEST_ORIGIN, 'content-type': 'multipart/form-data; boundary=x' },
      payload: Buffer.from(''),
    });
    expect(response.statusCode).toBe(400);
    expect(ErrorResponseSchema.parse(response.json()).error.code).toBe(
      'IDEMPOTENCY_KEY_REQUIRED',
    );
  });

  it('netinkamas Idempotency-Key → VALIDATION_ERROR', async () => {
    const response = await uploadItem(context.app, {
      cookie,
      photos: [await makeJpeg()],
      idempotencyKey: 'not-a-uuid',
    });
    expect(response.statusCode).toBe(400);
    expect(ErrorResponseSchema.parse(response.json()).error.code).toBe('VALIDATION_ERROR');
  });
});

describe('POST /api/admin/items – atmetimas be pėdsakų', () => {
  async function expectRejected(
    response: { statusCode: number; json: () => unknown },
    status: number,
    code?: string,
  ): Promise<void> {
    expect(response.statusCode).toBe(status);
    if (code) {
      expect(ErrorResponseSchema.parse(response.json()).error.code).toBe(code);
    }
    expect(await context.prisma.intakeItem.count()).toBe(0);
    expect(await context.prisma.intakePhoto.count()).toBe(0);
    expect(await countFiles(join(context.uploadDir, 'items'))).toBe(0);
    expect(await countFiles(join(context.uploadDir, 'tmp'))).toBe(0);
  }

  it('0 nuotraukų → 400', async () => {
    await expectRejected(await uploadItem(context.app, { cookie, photos: [] }), 400, 'VALIDATION_ERROR');
  });

  it('9 nuotraukos → 400', async () => {
    const photos = await Promise.all(
      Array.from({ length: 9 }, (_value, index) => makeJpeg(400, 400, index + 1)),
    );
    await expectRejected(await uploadItem(context.app, { cookie, photos }), 400, 'VALIDATION_ERROR');
  });

  it('failas > 10 MiB → 413', async () => {
    const huge = Buffer.alloc(10 * 1024 * 1024 + 1024, 7);
    await expectRejected(
      await uploadItem(context.app, { cookie, photos: [huge] }),
      413,
      'PAYLOAD_TOO_LARGE',
    );
  });

  it('suklastotas .jpg su tekstu → 400 (sugadintas failas)', async () => {
    await expectRejected(
      await uploadItem(context.app, { cookie, photos: [Buffer.from('tai ne nuotrauka')] }),
      400,
      'VALIDATION_ERROR',
    );
  });

  it('SVG → 415', async () => {
    const svg = Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="400" height="400"/></svg>',
    );
    await expectRejected(
      await uploadItem(context.app, { cookie, photos: [svg] }),
      415,
      'UNSUPPORTED_MEDIA_TYPE',
    );
  });

  it('per maža raiška (< 320 px) → 400', async () => {
    await expectRejected(
      await uploadItem(context.app, { cookie, photos: [await makeJpeg(100, 100)] }),
      400,
      'VALIDATION_ERROR',
    );
  });

  it('dubliuojanti nuotrauka tame pačiame prašyme → DUPLICATE_PHOTO', async () => {
    const photo = await makeJpeg(800, 600, 42);
    await expectRejected(
      await uploadItem(context.app, { cookie, photos: [photo, photo] }),
      400,
      'DUPLICATE_PHOTO',
    );
  });

  it('neteisinga būklė → 400', async () => {
    await expectRejected(
      await uploadItem(context.app, {
        cookie,
        photos: [await makeJpeg()],
        fields: { condition: 'puiki' },
      }),
      400,
      'VALIDATION_ERROR',
    );
  });

  it('neteisinga savikaina → 400', async () => {
    await expectRejected(
      await uploadItem(context.app, {
        cookie,
        photos: [await makeJpeg()],
        fields: { costCents: '12,50' },
      }),
      400,
      'VALIDATION_ERROR',
    );
  });

  it('neautentifikuotas → 401', async () => {
    const response = await uploadItem(context.app, {
      cookie: '',
      photos: [await makeJpeg()],
    });
    expect(response.statusCode).toBe(401);
  });

  it('be leidžiamo Origin → 403', async () => {
    const response = await uploadItem(context.app, {
      cookie,
      photos: [await makeJpeg()],
      includeOrigin: false,
    });
    expect(response.statusCode).toBe(403);
  });
});

describe('sąrašas, detalė, retry ir failai', () => {
  async function createSimpleItem(seed = 1): Promise<CreateItemResponse> {
    const response = await uploadItem(context.app, {
      cookie,
      photos: [await makeJpeg(800, 600, seed)],
      fields: { barcode: `barcode-${seed}` },
    });
    expect(response.statusCode).toBe(201);
    return responseJson<CreateItemResponse>(response);
  }

  it('GET sąrašas grąžina naujausias prekes su nuotraukų skaičiumi', async () => {
    const first = await createSimpleItem(1);
    const second = await createSimpleItem(2);

    const invalid = await context.app.inject({
      method: 'GET',
      url: '/api/admin/items?limit=abc',
      headers: { cookie },
    });
    expect(invalid.statusCode).toBe(400);

    const response = await context.app.inject({
      method: 'GET',
      url: '/api/admin/items?limit=1',
      headers: { cookie },
    });
    expect(response.statusCode).toBe(200);
    const body = ItemsListResponseSchema.parse(response.json());
    expect(body.items).toHaveLength(1);
    expect(body.items[0]?.id).toBe(second.id);
    expect(body.items[0]?.photoCount).toBe(1);

    const all = await context.app.inject({
      method: 'GET',
      url: '/api/admin/items',
      headers: { cookie },
    });
    expect(ItemsListResponseSchema.parse(all.json()).items.map((item) => item.id)).toEqual([
      second.id,
      first.id,
    ]);
  });

  it('GET detalė grąžina nuotraukas; svetimas ID → 404', async () => {
    const item = await createSimpleItem(3);
    const response = await context.app.inject({
      method: 'GET',
      url: `/api/admin/items/${item.id}`,
      headers: { cookie },
    });
    expect(response.statusCode).toBe(200);
    const body = ItemDetailSchema.parse(response.json());
    expect(body.id).toBe(item.id);
    expect(body.photos).toHaveLength(1);

    const missing = await context.app.inject({
      method: 'GET',
      url: '/api/admin/items/00000000-0000-4000-8000-000000000000',
      headers: { cookie },
    });
    expect(missing.statusCode).toBe(404);
  });

  it('retry iš naujo įdeda nepavykusias nuotraukas ir job\'ą', async () => {
    const item = await createSimpleItem(4);
    await context.prisma.intakePhoto.updateMany({
      where: { itemId: item.id },
      data: { status: 'failed', errorCode: 'PROCESSING_FAILED' },
    });
    await context.prisma.intakeItem.update({
      where: { id: item.id },
      data: { status: 'needs_attention' },
    });
    context.queue.sends.length = 0;

    const response = await context.app.inject({
      method: 'POST',
      url: `/api/admin/items/${item.id}/retry`,
      headers: { cookie, origin: TEST_ORIGIN },
    });
    expect(response.statusCode).toBe(202);
    expect(responseJson<{ status: string }>(response).status).toBe('processing');
    expect(context.queue.sends).toHaveLength(1);

    const photo = await context.prisma.intakePhoto.findFirstOrThrow({
      where: { itemId: item.id },
    });
    expect(photo.status).toBe('pending');
    expect(photo.errorCode).toBeNull();
  });

  it('retry jau paruoštam item\'ui negrąžina naujo job\'o', async () => {
    const item = await createSimpleItem(5);
    await context.prisma.intakePhoto.updateMany({
      where: { itemId: item.id },
      data: { status: 'ready' },
    });
    await context.prisma.intakeItem.update({
      where: { id: item.id },
      data: { status: 'ready' },
    });
    context.queue.sends.length = 0;

    const response = await context.app.inject({
      method: 'POST',
      url: `/api/admin/items/${item.id}/retry`,
      headers: { cookie, origin: TEST_ORIGIN },
    });
    expect(response.statusCode).toBe(202);
    expect(responseJson<{ status: string }>(response).status).toBe('ready');
    expect(context.queue.sends).toHaveLength(0);
  });

  it('failų atsakymas reikalauja sesijos ir turi teisingas antraštes', async () => {
    const item = await createSimpleItem(6);
    const photo = await context.prisma.intakePhoto.findFirstOrThrow({
      where: { itemId: item.id },
    });

    const mainKey = `items/${item.id}/${photo.id}/main.jpg`;
    const thumbKey = `items/${item.id}/${photo.id}/thumb.jpg`;
    await mkdir(join(context.uploadDir, `items/${item.id}/${photo.id}`), { recursive: true });
    const image = await makeJpeg(1200, 900, 6);
    await writeFile(join(context.uploadDir, mainKey), image);
    await writeFile(join(context.uploadDir, thumbKey), image);
    await context.prisma.intakePhoto.update({
      where: { id: photo.id },
      data: {
        storageKey: mainKey,
        thumbnailKey: thumbKey,
        status: 'ready',
        width: 1200,
        height: 900,
      },
    });

    const main = await context.app.inject({
      method: 'GET',
      url: `/api/admin/items/${item.id}/photos/${photo.id}/main`,
      headers: { cookie },
    });
    expect(main.statusCode).toBe(200);
    expect(main.headers['content-type']).toBe('image/jpeg');
    expect(String(main.headers['cache-control'])).toContain('private');
    expect(String(main.headers.etag)).toContain(photo.checksumSha256);
    expect(main.rawPayload.length).toBe(image.length);

    const thumb = await context.app.inject({
      method: 'GET',
      url: `/api/admin/items/${item.id}/photos/${photo.id}/thumb`,
      headers: { cookie },
    });
    expect(thumb.statusCode).toBe(200);

    const anonymous = await context.app.inject({
      method: 'GET',
      url: `/api/admin/items/${item.id}/photos/${photo.id}/main`,
    });
    expect(anonymous.statusCode).toBe(401);

    const badVariant = await context.app.inject({
      method: 'GET',
      url: `/api/admin/items/${item.id}/photos/${photo.id}/full`,
      headers: { cookie },
    });
    expect(badVariant.statusCode).toBe(400);
  });

  it('job\'o įdėjimo klaida palieka item\'ą needs_attention ir leidžia retry', async () => {
    context.queue.failNext = true;
    const response = await uploadItem(context.app, {
      cookie,
      photos: [await makeJpeg(800, 600, 7)],
    });
    expect(response.statusCode).toBe(201);
    const body = responseJson<CreateItemResponse>(response);
    expect(body.status).toBe('needs_attention');

    const stored = await context.prisma.intakeItem.findUniqueOrThrow({ where: { id: body.id } });
    expect(stored.status).toBe('needs_attention');
    expect(context.queue.sends).toHaveLength(0);

    const retry = await context.app.inject({
      method: 'POST',
      url: `/api/admin/items/${body.id}/retry`,
      headers: { cookie, origin: TEST_ORIGIN },
    });
    expect(retry.statusCode).toBe(202);
    expect(context.queue.sends).toHaveLength(1);
  });
});
