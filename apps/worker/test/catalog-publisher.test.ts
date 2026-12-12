import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { Prisma } from '@bigsale/db';
import {
  AiRunOutputSchema,
  OPENAI_PROMPT_VERSION,
  type AiRunOutput,
} from '@bigsale/contracts';
import { CatalogPublisherService } from '../src/catalog/catalog-publisher.service';
import {
  createAdmin,
  createWorkerTestContext,
  resetWorkerDatabase,
  type WorkerTestContext,
} from './helpers/test-context';

let context: WorkerTestContext;
let publisher: CatalogPublisherService;

function card(overrides: Partial<AiRunOutput> = {}): AiRunOutput {
  return AiRunOutputSchema.parse({
    isMock: false,
    title: 'Juodi ARNE sportbačiai, 42',
    description: 'Juodi sportbačiai su kreminės spalvos padu.',
    category: 'Avalynė > Laisvalaikio sportbačiai',
    condition: 'Matomos nedidelės pado žymės.',
    identification: { model: null, manufacturer: 'ARNE', confidence: 'medium' },
    attributes: [{ name: 'Dydis', value: '42', sourceUrl: null }],
    priceSuggestion: { amountCents: 6500, sourceUrl: 'https://arneclo.com/x' },
    safetyFlags: [],
    sources: [],
    missingInformation: [],
    warnings: ['Vidinė pastaba'],
    ...overrides,
  });
}

async function createRun(options: {
  output: AiRunOutput | null;
  condition?: 'good' | null;
  photoStatus?: 'ready' | 'pending';
}): Promise<{ runId: string; intakeItemId: string }> {
  const adminId = await createAdmin(context.prisma);
  const intake = await context.prisma.intakeItem.create({
    data: {
      createdBy: adminId,
      clientRequestId: randomUUID(),
      status: 'ready',
      condition: options.condition === undefined ? 'good' : options.condition,
    },
  });
  await context.prisma.intakePhoto.create({
    data: {
      id: randomUUID(),
      itemId: intake.id,
      storageKey: `items/${intake.id}/photo/main.jpg`,
      mimeType: 'image/jpeg',
      bytes: 10,
      checksumSha256: randomUUID().replace(/-/g, ''),
      sortOrder: 0,
      status: options.photoStatus ?? 'ready',
    },
  });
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
      output:
        options.output === null
          ? null
          : (options.output as unknown as Prisma.InputJsonValue),
      finishedAt: new Date(),
      durationMs: 19083,
      costMicroUsd: 27579,
    },
  });
  return { runId: run.id, intakeItemId: intake.id };
}

beforeAll(async () => {
  context = await createWorkerTestContext();
  publisher = new CatalogPublisherService(context.prisma);
});

afterAll(async () => {
  await context.prisma.$disconnect();
});

beforeEach(async () => {
  await resetWorkerDatabase(context.prisma);
});

describe('CatalogPublisherService', () => {
  it('publikuoja pilną realų AI rezultatą', async () => {
    const { runId, intakeItemId } = await createRun({ output: card() });

    await publisher.publishFromRun(runId, 'request-1');

    const product = await context.prisma.product.findUnique({
      where: { intakeItemId },
    });
    expect(product).not.toBeNull();
    expect(product?.status).toBe('published');
    expect(product?.title).toBe('Juodi ARNE sportbačiai, 42');
    expect(product?.priceCents).toBe(6500);
    expect(product?.runId).toBe(runId);
    expect(product?.publishedAt).not.toBeNull();
    expect(product?.internalNotes).toMatchObject({
      warnings: ['Vidinė pastaba'],
      costMicroUsd: 27579,
    });
    expect(product?.publicationIssues).toEqual([]);
  });

  it('įprasti saugos įspėjimai neblokuoja ir lieka kortelėje', async () => {
    const { runId, intakeItemId } = await createRun({
      output: card({ safetyFlags: ['Smulkios detalės – pavojus užspringti'] }),
    });

    await publisher.publishFromRun(runId, 'request-1');

    const product = await context.prisma.product.findUniqueOrThrow({
      where: { intakeItemId },
    });
    expect(product.status).toBe('published');
    expect(product.publicationIssues).toEqual([]);
    expect((product.internalNotes as { safetyFlags: string[] }).safetyFlags).toEqual([
      'Smulkios detalės – pavojus užspringti',
    ]);
  });

  it('konkrečią draudimo priežastį palieka juodraštyje', async () => {
    const { runId, intakeItemId } = await createRun({
      output: card({ blockingIssue: 'Draudžiama parduoti be CE dokumentų.' }),
    });

    await publisher.publishFromRun(runId, 'request-1');

    const product = await context.prisma.product.findUniqueOrThrow({
      where: { intakeItemId },
    });
    expect(product.status).toBe('draft');
    expect((product.publicationIssues as string[]).join(' ')).toContain(
      'Prekė neparduodama',
    );
  });

  it('mock rezultato nepaverčia produktu', async () => {
    const { runId, intakeItemId } = await createRun({
      output: card({ isMock: true }),
    });

    await publisher.publishFromRun(runId, 'request-1');

    const product = await context.prisma.product.findUnique({
      where: { intakeItemId },
    });
    expect(product).toBeNull();
  });

  it('nekartoja produkto ir neperrašo esamo', async () => {
    const { runId, intakeItemId } = await createRun({ output: card() });

    await publisher.publishFromRun(runId, 'request-1');
    await context.prisma.product.update({
      where: { intakeItemId },
      data: { title: 'Administratoriaus pataisytas pavadinimas' },
    });
    await publisher.publishFromRun(runId, 'request-2');

    const products = await context.prisma.product.findMany({ where: { intakeItemId } });
    expect(products).toHaveLength(1);
    expect(products[0]?.title).toBe('Administratoriaus pataisytas pavadinimas');
  });

  it('atnaujina automatinį juodraštį nauju AI rezultatu ir paskelbia', async () => {
    const { runId, intakeItemId } = await createRun({
      output: card({ condition: null, safetyFlags: [] }),
      condition: null,
    });

    await publisher.publishFromRun(runId, 'request-1');
    const draft = await context.prisma.product.findUniqueOrThrow({
      where: { intakeItemId },
    });
    expect(draft.status).toBe('draft');
    expect((draft.publicationIssues as string[]).join(' ')).toContain('būklės');

    const experiment = await context.prisma.experimentItem.findUniqueOrThrow({
      where: { intakeItemId },
      select: { id: true },
    });
    const secondRun = await context.prisma.experimentRun.create({
      data: {
        expItemId: experiment.id,
        mode: 'C',
        attempt: 2,
        status: 'succeeded',
        provider: 'openai',
        modelId: 'gpt-6.2-sol',
        promptVersion: OPENAI_PROMPT_VERSION,
        parameters: {},
        inputSnapshot: { mode: 'C', promptVersion: OPENAI_PROMPT_VERSION, photos: [] },
        output: card() as unknown as Prisma.InputJsonValue,
        finishedAt: new Date(),
        durationMs: 12000,
        costMicroUsd: 30000,
      },
    });

    await publisher.publishFromRun(secondRun.id, 'request-2');

    const published = await context.prisma.product.findUniqueOrThrow({
      where: { intakeItemId },
    });
    expect(published.id).toBe(draft.id);
    expect(published.status).toBe('published');
    expect(published.runId).toBe(secondRun.id);
    expect(published.conditionNote).toContain('pado žymės');
    expect(published.publicationIssues).toEqual([]);
  });

  it('neperrašo administratoriaus koreguoto juodraščio', async () => {
    const { runId, intakeItemId } = await createRun({
      output: card({ condition: null }),
      condition: null,
    });
    await publisher.publishFromRun(runId, 'request-1');
    await context.prisma.product.update({
      where: { intakeItemId },
      data: {
        title: 'Rankinis pavadinimas',
        manuallyEditedAt: new Date(),
      },
    });

    const experiment = await context.prisma.experimentItem.findUniqueOrThrow({
      where: { intakeItemId },
      select: { id: true },
    });
    const secondRun = await context.prisma.experimentRun.create({
      data: {
        expItemId: experiment.id,
        mode: 'C',
        attempt: 2,
        status: 'succeeded',
        provider: 'openai',
        modelId: 'gpt-6.2-sol',
        promptVersion: OPENAI_PROMPT_VERSION,
        parameters: {},
        inputSnapshot: { mode: 'C', promptVersion: OPENAI_PROMPT_VERSION, photos: [] },
        output: card() as unknown as Prisma.InputJsonValue,
        finishedAt: new Date(),
        durationMs: 12000,
        costMicroUsd: 30000,
      },
    });

    await publisher.publishFromRun(secondRun.id, 'request-2');

    const product = await context.prisma.product.findUniqueOrThrow({
      where: { intakeItemId },
    });
    expect(product.title).toBe('Rankinis pavadinimas');
    expect(product.status).toBe('draft');
  });

  it('be nuotraukos sukuria juodraštį', async () => {
    const { runId, intakeItemId } = await createRun({
      output: card(),
      photoStatus: 'pending',
    });

    await publisher.publishFromRun(runId, 'request-1');

    const product = await context.prisma.product.findUnique({
      where: { intakeItemId },
    });
    expect(product?.status).toBe('draft');
    expect((product?.publicationIssues as string[]).join(' ')).toContain('nuotraukos');
  });
});
