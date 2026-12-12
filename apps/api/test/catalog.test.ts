import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import {
  AdminProductDetailSchema,
  AiRunOutputSchema,
  ItemDetailSchema,
  ItemsListResponseSchema,
  EXPERIMENT_PROMPT_VERSION,
  OPENAI_PROMPT_VERSION,
  ReprocessItemResponseSchema,
  StoreProductDetailSchema,
  StoreProductsResponseSchema,
  type AdminProductDetail,
  type AiRunOutput,
} from '@bigsale/contracts';
import type { Prisma } from '@bigsale/db';
import {
  ADMIN_EMAIL,
  TEST_ORIGIN,
  createTestContext,
  login,
  resetDatabase,
  seedAdmin,
  type TestContext,
} from './helpers/test-app';

let context: TestContext;
let cookie: string;
let adminId: string;

function json<T>(response: { body: string }): T {
  return JSON.parse(response.body) as T;
}

function headers(extra: Record<string, string> = {}): Record<string, string> {
  return { cookie, origin: TEST_ORIGIN, 'content-type': 'application/json', ...extra };
}

function card(overrides: Partial<AiRunOutput> = {}): AiRunOutput {
  return AiRunOutputSchema.parse({
    isMock: false,
    title: 'Juodi ARNE laisvalaikio sportbačiai, 42 dydis',
    description: 'Juodi suvarstomi ARNE sportbačiai su kreminės spalvos padu.',
    category: 'Avalynė > Laisvalaikio sportbačiai',
    condition: 'Matoma pritvirtinta pakabinama etiketė, nežymios pado žymės.',
    identification: { model: null, manufacturer: 'ARNE', confidence: 'medium' },
    attributes: [
      { name: 'Prekės ženklas', value: 'ARNE', sourceUrl: null },
      { name: 'Dydis', value: '42', sourceUrl: null },
    ],
    priceSuggestion: {
      amountCents: 6500,
      sourceUrl: 'https://arneclo.com/products/club-trainer-black-off-white',
    },
    safetyFlags: [],
    sources: [
      {
        url: 'https://arneclo.com/products/club-trainer-black-off-white',
        title: 'ARNE',
        quote: '£130.00',
      },
    ],
    missingInformation: [
      { field: 'identification.model', question: 'Ar yra modelio kodas?' },
    ],
    warnings: ['Kaina – analogo pagrindu.'],
    ...overrides,
  });
}

async function createIntakeWithRun(
  options: {
    output?: AiRunOutput;
    condition?: 'good' | null;
    photoCount?: number;
  } = {},
): Promise<{ intakeItemId: string; runId: string; photoIds: string[] }> {
  const intake = await context.prisma.intakeItem.create({
    data: {
      createdBy: adminId,
      clientRequestId: randomUUID(),
      status: 'ready',
      condition: options.condition ?? 'good',
      physicalCheck: 'Dydis 42. Turiu ir 42,5.',
    },
  });

  const photoCount = options.photoCount ?? 2;
  const photoIds: string[] = [];
  for (let index = 0; index < photoCount; index += 1) {
    const photo = await context.prisma.intakePhoto.create({
      data: {
        itemId: intake.id,
        storageKey: `items/${intake.id}/p${index}/main.jpg`,
        mimeType: 'image/jpeg',
        bytes: 4,
        checksumSha256: `checksum-${index}`,
        sortOrder: index,
        status: 'ready',
      },
    });
    const absolute = join(context.uploadDir, photo.storageKey);
    await mkdir(dirname(absolute), { recursive: true });
    await writeFile(absolute, Buffer.from([0xff, 0xd8, 0xff, 0xd9]));
    photoIds.push(photo.id);
  }

  const experiment = await context.prisma.experimentItem.create({
    data: {
      intakeItemId: intake.id,
      category: 'Automatinis apdorojimas',
      createdBy: adminId,
    },
  });
  const run = await context.prisma.experimentRun.create({
    data: {
      expItemId: experiment.id,
      mode: 'C',
      attempt: 1,
      status: 'succeeded',
      provider: 'openai',
      modelId: 'gpt-6.2-sol',
      promptVersion: OPENAI_PROMPT_VERSION,
      parameters: {},
      inputSnapshot: { mode: 'C', promptVersion: OPENAI_PROMPT_VERSION, photos: [] },
      output: (options.output ?? card()) as unknown as Prisma.InputJsonValue,
      finishedAt: new Date(),
      durationMs: 19083,
      costMicroUsd: 27579,
    },
  });

  return { intakeItemId: intake.id, runId: run.id, photoIds };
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
  const admin = await context.prisma.adminUser.findFirstOrThrow({
    where: { email: ADMIN_EMAIL },
  });
  adminId = admin.id;
  cookie = await login(context.app);
});

describe('catalog API', () => {
  it('publikuoja ARNE kortelę ir rodo ją viešai be vidinių laukų', async () => {
    const { intakeItemId, photoIds } = await createIntakeWithRun();

    const created = await context.app.inject({
      method: 'POST',
      url: '/api/admin/products',
      headers: headers(),
      payload: JSON.stringify({ intakeItemId }),
    });
    expect(created.statusCode).toBe(201);
    const product = AdminProductDetailSchema.parse(json(created));
    expect(product.status).toBe('published');
    expect(product.title).toContain('ARNE');
    expect(product.priceCents).toBe(6500);
    expect(product.internalNotes.warnings).toContain('Kaina – analogo pagrindu.');

    const list = await context.app.inject({
      method: 'GET',
      url: '/api/store/products',
    });
    expect(list.statusCode).toBe(200);
    expect(list.body).not.toContain('internalNotes');
    expect(list.body).not.toContain('Kaina – analogo pagrindu');
    const parsedList = StoreProductsResponseSchema.parse(json(list));
    expect(parsedList.items).toHaveLength(1);
    expect(parsedList.items[0]?.id).toBe(product.id);

    const detail = await context.app.inject({
      method: 'GET',
      url: `/api/store/products/${product.id}`,
    });
    expect(detail.statusCode).toBe(200);
    expect(detail.body).not.toContain('missingInformation');
    expect(detail.body).not.toContain('sources');
    expect(detail.body).not.toContain('warnings');
    const parsedDetail = StoreProductDetailSchema.parse(json(detail));
    expect(parsedDetail.photos).toHaveLength(2);
    expect(parsedDetail.attributes).toHaveLength(2);

    const photo = await context.app.inject({
      method: 'GET',
      url: `/api/store/products/${product.id}/photos/${photoIds[0]}/main`,
    });
    expect(photo.statusCode).toBe(200);
    expect(photo.headers['content-type']).toBe('image/jpeg');
  });

  it('admin korekcija matoma parduotuvėje, o paslėpta prekė išnyksta', async () => {
    const { intakeItemId } = await createIntakeWithRun();
    const created = await context.app.inject({
      method: 'POST',
      url: '/api/admin/products',
      headers: headers(),
      payload: JSON.stringify({ intakeItemId }),
    });
    const product = AdminProductDetailSchema.parse(json(created));

    const updated = await context.app.inject({
      method: 'PUT',
      url: `/api/admin/products/${product.id}`,
      headers: headers(),
      payload: JSON.stringify({
        title: 'ARNE Club Trainer sportbačiai, 42',
        description: 'Juodi ARNE sportbačiai, 42 dydis. Turime ir 42,5.',
        category: 'Avalynė > Sportbačiai',
        condition: 'good',
        conditionNote: 'Nedidelės pado žymės.',
        priceCents: 5900,
        attributes: [{ name: 'Dydis', value: '42' }],
      }),
    });
    expect(updated.statusCode).toBe(200);

    const storeDetail = await context.app.inject({
      method: 'GET',
      url: `/api/store/products/${product.id}`,
    });
    const parsedStore = StoreProductDetailSchema.parse(json(storeDetail));
    expect(parsedStore.title).toBe('ARNE Club Trainer sportbačiai, 42');
    expect(parsedStore.priceCents).toBe(5900);

    const hidden = await context.app.inject({
      method: 'PATCH',
      url: `/api/admin/products/${product.id}/status`,
      headers: headers(),
      payload: JSON.stringify({ status: 'hidden' }),
    });
    expect(hidden.statusCode).toBe(200);

    const gone = await context.app.inject({
      method: 'GET',
      url: `/api/store/products/${product.id}`,
    });
    expect(gone.statusCode).toBe(404);

    const emptyList = await context.app.inject({
      method: 'GET',
      url: '/api/store/products',
    });
    expect(StoreProductsResponseSchema.parse(json(emptyList)).items).toHaveLength(0);
  });

  it('įprasti saugos įspėjimai publikuoja ir rodomi pirkėjui', async () => {
    const { intakeItemId } = await createIntakeWithRun({
      output: card({
        safetyFlags: ['Smulkios detalės – pavojus užspringti', 'Rekomenduojama 10+'],
      }),
    });

    const created = await context.app.inject({
      method: 'POST',
      url: '/api/admin/products',
      headers: headers(),
      payload: JSON.stringify({ intakeItemId }),
    });
    expect(created.statusCode).toBe(201);
    const product: AdminProductDetail = AdminProductDetailSchema.parse(json(created));
    expect(product.status).toBe('published');
    expect(product.publicationIssues).toEqual([]);

    const detail = await context.app.inject({
      method: 'GET',
      url: `/api/store/products/${product.id}`,
    });
    const parsed = StoreProductDetailSchema.parse(json(detail));
    expect(parsed.safetyWarnings).toEqual([
      'Smulkios detalės – pavojus užspringti',
      'Rekomenduojama 10+',
    ]);
  });

  it('konkretus draudimas sukuria juodraštį ir neleidžia publikuoti', async () => {
    const { intakeItemId } = await createIntakeWithRun({
      output: card({ blockingIssue: 'Draudžiama parduoti be CE dokumentų.' }),
    });

    const created = await context.app.inject({
      method: 'POST',
      url: '/api/admin/products',
      headers: headers(),
      payload: JSON.stringify({ intakeItemId }),
    });
    expect(created.statusCode).toBe(201);
    const product: AdminProductDetail = AdminProductDetailSchema.parse(json(created));
    expect(product.status).toBe('draft');
    expect(product.publicationIssues.join(' ')).toContain('Prekė neparduodama');

    const publish = await context.app.inject({
      method: 'PATCH',
      url: `/api/admin/products/${product.id}/status`,
      headers: headers(),
      payload: JSON.stringify({ status: 'published' }),
    });
    expect(publish.statusCode).toBe(409);
    expect(publish.body).toContain('PRODUCT_NOT_PUBLISHABLE');
  });

  it('pakartotinis publikavimas neduoda dublikato', async () => {
    const { intakeItemId } = await createIntakeWithRun();
    const first = await context.app.inject({
      method: 'POST',
      url: '/api/admin/products',
      headers: headers(),
      payload: JSON.stringify({ intakeItemId }),
    });
    const second = await context.app.inject({
      method: 'POST',
      url: '/api/admin/products',
      headers: headers(),
      payload: JSON.stringify({ intakeItemId }),
    });
    expect(second.statusCode).toBe(201);
    expect(AdminProductDetailSchema.parse(json(second)).id).toBe(
      AdminProductDetailSchema.parse(json(first)).id,
    );
    expect(await context.prisma.product.count()).toBe(1);
  });

  it('be AI rezultato prekės sukurti negalima', async () => {
    const intake = await context.prisma.intakeItem.create({
      data: {
        createdBy: adminId,
        clientRequestId: randomUUID(),
        status: 'ready',
      },
    });
    const response = await context.app.inject({
      method: 'POST',
      url: '/api/admin/products',
      headers: headers(),
      payload: JSON.stringify({ intakeItemId: intake.id }),
    });
    expect(response.statusCode).toBe(409);
    expect(response.body).toContain('CATALOG_SOURCE_NOT_FOUND');
  });

  it('admin sąrašas rodo pavadinimą, nuotrauką ir paskelbimo būseną', async () => {
    const { intakeItemId } = await createIntakeWithRun();
    const created = await context.app.inject({
      method: 'POST',
      url: '/api/admin/products',
      headers: headers(),
      payload: JSON.stringify({ intakeItemId }),
    });
    const product = AdminProductDetailSchema.parse(json(created));

    const list = await context.app.inject({
      method: 'GET',
      url: '/api/admin/items?limit=20',
      headers: { cookie },
    });
    expect(list.statusCode).toBe(200);
    const parsedList = ItemsListResponseSchema.parse(json(list));
    const item = parsedList.items.find((entry) => entry.id === intakeItemId);
    expect(item).toMatchObject({
      title: 'Juodi ARNE laisvalaikio sportbačiai, 42 dydis',
      workflowState: 'published',
      productId: product.id,
      productStatus: 'published',
    });
    expect(item?.primaryPhotoId).toBeTruthy();

    const detail = await context.app.inject({
      method: 'GET',
      url: `/api/admin/items/${intakeItemId}`,
      headers: { cookie },
    });
    const parsedDetail = ItemDetailSchema.parse(json(detail));
    expect(parsedDetail.workflowState).toBe('published');
    expect(parsedDetail.workflowMessage).toContain('Paskelbta');
    expect(parsedDetail.productId).toBe(product.id);
  });

  it('juodraštis rodo konkrečią nepaskelbimo priežastį', async () => {
    const { intakeItemId } = await createIntakeWithRun({
      output: card({ blockingIssue: 'Draudžiama parduoti be CE dokumentų.' }),
    });
    await context.app.inject({
      method: 'POST',
      url: '/api/admin/products',
      headers: headers(),
      payload: JSON.stringify({ intakeItemId }),
    });

    const detail = await context.app.inject({
      method: 'GET',
      url: `/api/admin/items/${intakeItemId}`,
      headers: { cookie },
    });
    const parsed = ItemDetailSchema.parse(json(detail));
    expect(parsed.workflowState).toBe('unpublished');
    expect(parsed.productStatus).toBe('draft');
    expect(parsed.workflowMessage).toContain('Nepaskelbta');
    expect(parsed.workflowMessage).toContain('Prekė neparduodama');
  });

  it('reprocess paleidžia naują AI bandymą tam pačiam intake įrašui', async () => {
    const { intakeItemId } = await createIntakeWithRun();
    context.queue.experimentSends.length = 0;

    const response = await context.app.inject({
      method: 'POST',
      url: `/api/admin/items/${intakeItemId}/reprocess`,
      headers: { cookie, origin: TEST_ORIGIN },
    });

    expect(response.statusCode).toBe(202);
    const parsed = ReprocessItemResponseSchema.parse(json(response));
    expect(parsed.attempt).toBe(2);
    expect(context.queue.experimentSends).toHaveLength(1);
    expect(context.queue.experimentSends[0]?.runId).toBe(parsed.runId);

    const run = await context.prisma.experimentRun.findUniqueOrThrow({
      where: { id: parsed.runId },
    });
    expect(run.status).toBe('queued');
    expect(run.promptVersion).toBe(EXPERIMENT_PROMPT_VERSION);
  });

  it('vykstant naujam AI bandymui rodo apdorojama, net jei yra senas juodraštis', async () => {
    const { intakeItemId } = await createIntakeWithRun({
      output: card({ blockingIssue: 'Draudžiama parduoti be CE dokumentų.' }),
    });
    await context.app.inject({
      method: 'POST',
      url: '/api/admin/products',
      headers: headers(),
      payload: JSON.stringify({ intakeItemId }),
    });

    const experiment = await context.prisma.experimentItem.findUniqueOrThrow({
      where: { intakeItemId },
      select: { id: true },
    });
    await context.prisma.experimentRun.create({
      data: {
        expItemId: experiment.id,
        mode: 'C',
        attempt: 2,
        status: 'queued',
        provider: 'openai',
        modelId: 'gpt-6.2-sol',
        promptVersion: OPENAI_PROMPT_VERSION,
        parameters: {},
        inputSnapshot: { mode: 'C', promptVersion: OPENAI_PROMPT_VERSION, photos: [] },
      },
    });

    const detail = await context.app.inject({
      method: 'GET',
      url: `/api/admin/items/${intakeItemId}`,
      headers: { cookie },
    });
    const parsed = ItemDetailSchema.parse(json(detail));
    expect(parsed.workflowState).toBe('processing');
    expect(parsed.workflowMessage).toBe('AI apdoroja prekę.');
  });
});
