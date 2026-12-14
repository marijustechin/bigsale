import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { WorkerEnv } from '@bigsale/config';
import {
  AiRunOutputSchema,
  buildExperimentInputSnapshot,
  type AiRunOutput,
  type ExperimentMode,
} from '@bigsale/contracts';
import type { Prisma } from '@bigsale/db';
import {
  AiProviderError,
  ZERO_USAGE,
  type AiAdapter,
  type AiRunResult,
  type AiRunUsage,
  type ExperimentRunInput,
} from '../src/experiment/ai-adapter';
import { ExperimentProcessorService } from '../src/experiment/experiment-processor.service';
import { CatalogPublisherService } from '../src/catalog/catalog-publisher.service';
import { MockAiAdapter } from '../src/experiment/mock-adapter';
import {
  createAdmin,
  createWorkerTestContext,
  resetWorkerDatabase,
  type WorkerTestContext,
} from './helpers/test-context';

let context: WorkerTestContext;

function mockOutput(): AiRunOutput {
  return {
    isMock: true,
    title: null,
    identification: { model: 'MOCK model 1A2B', manufacturer: null, confidence: 'high' },
    attributes: [],
    description: 'MOCK aprašymas',
    category: null,
    condition: null,
    priceSuggestion: null,
    safetyFlags: [],
    sources: [],
    missingInformation: [],
    warnings: ['Mock rezultatas, ne produkcijos duomenys'],
  };
}

interface FakeAdapterOptions {
  provider?: 'mock' | 'openai';
  estimateMicroUsd?: number;
  usage?: AiRunUsage;
  output?: AiRunOutput;
  error?: Error;
  /** Resolves when the test releases the call, so an in-flight reservation can be observed. */
  gate?: Promise<void>;
  onRun?: (input: ExperimentRunInput) => Promise<void>;
}

class FakeAdapter implements AiAdapter {
  readonly provider: 'mock' | 'openai';
  readonly modelId: string;
  readonly promptVersion = 'fake-prompt-v1';
  readonly requestParameters = { fake: true };
  estimateCalls = 0;
  runCalls = 0;
  private readonly options: FakeAdapterOptions;

  constructor(options: FakeAdapterOptions = {}) {
    this.options = options;
    this.provider = options.provider ?? 'openai';
    this.modelId = 'fake-model';
  }

  estimateCostMicroUsd(): Promise<number> {
    this.estimateCalls += 1;
    return Promise.resolve(this.options.estimateMicroUsd ?? 1_000);
  }

  async run(input: ExperimentRunInput): Promise<AiRunResult> {
    this.runCalls += 1;
    if (this.options.onRun) {
      await this.options.onRun(input);
    }
    if (this.options.gate) {
      await this.options.gate;
    }
    if (this.options.error) {
      throw this.options.error;
    }
    return {
      output: this.options.output ?? { ...mockOutput(), isMock: false },
      usage: this.options.usage ?? { ...ZERO_USAGE, costMicroUsd: this.options.estimateMicroUsd ?? 0 },
    };
  }
}

function processorWith(
  adapter: AiAdapter,
  overrides: Partial<WorkerEnv> = {},
): ExperimentProcessorService {
  return new ExperimentProcessorService(
    context.prisma,
    adapter,
    { ...context.env, ...overrides },
    new CatalogPublisherService(context.prisma),
  );
}

interface LabFixture {
  expItemId: string;
  runId: string;
  mode: ExperimentMode;
}

async function createLabFixture(
  options: {
    mode?: ExperimentMode;
    snapshotOverride?: unknown;
    status?: 'queued' | 'succeeded';
    provider?: string;
    costMicroUsd?: number;
  } = {},
): Promise<LabFixture> {
  const adminId = await createAdmin(context.prisma);
  const intake = await context.prisma.intakeItem.create({
    data: {
      createdBy: adminId,
      clientRequestId: randomUUID(),
      status: 'ready',
      barcode: '4770123456789',
      condition: 'good',
      physicalCheck: 'Veikia',
      costCents: 350,
    },
  });
  const photo = await context.prisma.intakePhoto.create({
    data: {
      itemId: intake.id,
      storageKey: `items/${intake.id}/p0/main.jpg`,
      mimeType: 'image/jpeg',
      bytes: 100,
      checksumSha256: `checksum-${randomUUID()}`,
      sortOrder: 0,
      status: 'ready',
      width: 1600,
      height: 1600,
    },
  });
  const expItem = await context.prisma.experimentItem.create({
    data: { intakeItemId: intake.id, category: 'virtuvės reikmenys', createdBy: adminId },
  });
  await context.prisma.experimentGroundTruth.create({
    data: {
      expItemId: expItem.id,
      model: 'Bosch TKA 3',
      attributes: { galia: '1200 W' },
      priceSources: [],
      safetyFlags: [],
      evaluator: 'Marijus',
      recordedAt: new Date(),
      lockedAt: new Date(),
    },
  });

  const mode = options.mode ?? 'A';
  const snapshot = buildExperimentInputSnapshot({
    mode,
    promptVersion: 'lab-mock-v1',
    photos: [{ id: photo.id, sortOrder: 0 }],
    intake: {
      barcode: intake.barcode,
      condition: intake.condition,
      physicalCheck: intake.physicalCheck,
      costCents: intake.costCents,
    },
  });

  const run = await context.prisma.experimentRun.create({
    data: {
      expItemId: expItem.id,
      mode,
      attempt: 1,
      status: options.status ?? 'queued',
      provider: options.provider ?? 'mock',
      modelId: 'mock-lab-model-v1',
      promptVersion: 'lab-mock-v1',
      parameters: { temperature: 0 },
      inputSnapshot: (options.snapshotOverride ?? snapshot) as Prisma.InputJsonValue,
      costMicroUsd: options.costMicroUsd ?? null,
    },
  });

  return { expItemId: expItem.id, runId: run.id, mode };
}

beforeAll(async () => {
  context = await createWorkerTestContext();
});

afterAll(async () => {
  await context.prisma.$disconnect();
});

beforeEach(async () => {
  await resetWorkerDatabase(context.prisma);
});

describe('MockAiAdapter', () => {
  const input: ExperimentRunInput = {
    runId: 'run-1',
    expItemId: 'item-1',
    mode: 'A',
    promptVersion: 'lab-mock-v1',
    snapshot: {
      mode: 'A',
      promptVersion: 'lab-mock-v1',
      photos: [{ id: '11111111-1111-4111-8111-111111111111', sortOrder: 0 }],
    },
  };

  it('deterministinis tam pačiam įėjimui', async () => {
    const adapter = new MockAiAdapter();
    const first = await adapter.run(input);
    const second = await adapter.run(input);
    expect(second).toEqual(first);
  });

  it('skiriasi skirtingiems režimams', async () => {
    const adapter = new MockAiAdapter();
    const a = (await adapter.run(input)).output;
    const b = (await adapter.run({ ...input, mode: 'B' })).output;
    expect(a.identification.confidence).toBe('low');
    expect(b.identification.confidence).toBe('medium');
    expect(a.attributes.length).toBe(1);
    expect(b.attributes.length).toBe(2);
  });

  it('neturi išgalvotų šaltinių, kainos ar saugos vėliavų ir kainuoja 0', async () => {
    const adapter = new MockAiAdapter();
    const result = await adapter.run(input);
    const output = AiRunOutputSchema.parse(result.output);
    expect(output.isMock).toBe(true);
    expect(output.title).toBeNull();
    expect(output.sources).toEqual([]);
    expect(output.priceSuggestion).toBeNull();
    expect(output.safetyFlags).toEqual([]);
    expect(output.missingInformation).toEqual([]);
    expect(output.attributes.every((attribute) => attribute.sourceUrl === null)).toBe(true);
    expect(output.warnings.join(' ')).toContain('Mock');
    expect(result.usage.costMicroUsd).toBe(0);
    expect(await adapter.estimateCostMicroUsd(input)).toBe(0);
  });

  it('niekada nemini etalono modelio', async () => {
    const adapter = new MockAiAdapter();
    const result = await adapter.run(input);
    expect(JSON.stringify(result.output)).not.toContain('Bosch');
  });
});

describe('experiment.run apdorojimas (mock)', () => {
  it('pažymi run\'ą succeeded ir įrašo output bei nulinius kaštus', async () => {
    const fixture = await createLabFixture({ mode: 'C' });
    const processor = processorWith(new MockAiAdapter());

    await processor.processRun(fixture.runId, 'request-1');

    const stored = await context.prisma.experimentRun.findUniqueOrThrow({
      where: { id: fixture.runId },
    });
    expect(stored.status).toBe('succeeded');
    expect(stored.error).toBeNull();
    expect(stored.output).not.toBeNull();
    expect(stored.durationMs).not.toBeNull();
    expect(stored.inputTokens).toBe(0);
    expect(stored.outputTokens).toBe(0);
    expect(stored.reasoningTokens).toBe(0);
    expect(stored.searchCalls).toBe(0);
    expect(stored.costMicroUsd).toBe(0);
    expect(stored.costReservedMicroUsd).toBeNull();
    expect(stored.provider).toBe('mock');
    expect(AiRunOutputSchema.parse(stored.output).isMock).toBe(true);

    const audit = await context.prisma.auditLog.findFirst({
      where: { action: 'lab.run_completed', entityId: fixture.runId },
    });
    expect(audit).not.toBeNull();
  });

  it('idempotentinis: pakartotinis job\'as neperrašo rezultato', async () => {
    const fixture = await createLabFixture();
    const processor = processorWith(new MockAiAdapter());
    await processor.processRun(fixture.runId, 'request-1');
    const first = await context.prisma.experimentRun.findUniqueOrThrow({
      where: { id: fixture.runId },
    });

    await processor.processRun(fixture.runId, 'request-2');

    const second = await context.prisma.experimentRun.findUniqueOrThrow({
      where: { id: fixture.runId },
    });
    expect(second.output).toEqual(first.output);
    expect(second.finishedAt?.toISOString()).toBe(first.finishedAt?.toISOString());
  });

  it('perduoda administravimo AI atmintį adapteriui', async () => {
    await context.prisma.appMeta.upsert({
      where: { key: 'ai_memory' },
      create: { key: 'ai_memory', value: 'Visada rašyk trumpai.' },
      update: { value: 'Visada rašyk trumpai.' },
    });
    const fixture = await createLabFixture({ mode: 'A' });
    let received = '';
    const processor = processorWith(
      new FakeAdapter({
        provider: 'mock',
        onRun: async (input) => {
          received = input.aiMemory ?? '';
        },
      }),
    );

    await processor.processRun(fixture.runId, 'request-1');

    expect(received).toBe('Visada rašyk trumpai.');
  });

  it('klaida pažymi failed ir nepaliečia kito run\'o', async () => {
    const broken = await createLabFixture({ snapshotOverride: { mode: 'X' } });
    const healthy = await createLabFixture({ mode: 'B' });
    const processor = processorWith(new MockAiAdapter());

    await processor.processRun(broken.runId, 'request-1');
    await processor.processRun(healthy.runId, 'request-1');

    const brokenStored = await context.prisma.experimentRun.findUniqueOrThrow({
      where: { id: broken.runId },
    });
    expect(brokenStored.status).toBe('failed');
    expect(brokenStored.error).toBeTruthy();
    expect(brokenStored.output).toBeNull();

    const healthyStored = await context.prisma.experimentRun.findUniqueOrThrow({
      where: { id: healthy.runId },
    });
    expect(healthyStored.status).toBe('succeeded');

    const audit = await context.prisma.auditLog.findFirst({
      where: { action: 'lab.run_failed', entityId: broken.runId },
    });
    expect(audit).not.toBeNull();
  });

  it('neegzistuojantis run\'as nekelia klaidos', async () => {
    const processor = processorWith(new MockAiAdapter());
    await expect(
      processor.processRun('00000000-0000-4000-8000-000000000000', 'request-1'),
    ).resolves.toBeUndefined();
  });

  it('saugo input snapshot be etalono laukų', async () => {
    const fixture = await createLabFixture({ mode: 'A' });
    const processor = processorWith(new MockAiAdapter());
    await processor.processRun(fixture.runId, 'request-1');

    const stored = await context.prisma.experimentRun.findUniqueOrThrow({
      where: { id: fixture.runId },
    });
    const snapshot = stored.inputSnapshot as Record<string, unknown>;
    expect(Object.keys(snapshot).sort()).toEqual(['mode', 'photos', 'promptVersion']);
    expect(JSON.stringify(snapshot)).not.toContain('Bosch');
  });
});

describe('AI vartai prieš kvietimą', () => {
  it('AI_ENABLED=false sustabdo realų adapterį be kvietimo', async () => {
    const fixture = await createLabFixture({ provider: 'openai' });
    const adapter = new FakeAdapter({ provider: 'openai' });
    const processor = processorWith(adapter, { AI_ENABLED: false });

    await processor.processRun(fixture.runId, 'request-1');

    const stored = await context.prisma.experimentRun.findUniqueOrThrow({
      where: { id: fixture.runId },
    });
    expect(stored.status).toBe('failed');
    expect(stored.error).toBe('AI_DISABLED');
    expect(stored.costMicroUsd).toBeNull();
    expect(adapter.runCalls).toBe(0);
    expect(adapter.estimateCalls).toBe(0);
  });

  it('be OPENAI_API_KEY – AI_NOT_CONFIGURED ir jokio kvietimo', async () => {
    const fixture = await createLabFixture({ provider: 'openai' });
    const adapter = new FakeAdapter({ provider: 'openai' });
    const processor = processorWith(adapter, { AI_ENABLED: true, OPENAI_API_KEY: undefined });

    await processor.processRun(fixture.runId, 'request-1');

    const stored = await context.prisma.experimentRun.findUniqueOrThrow({
      where: { id: fixture.runId },
    });
    expect(stored.status).toBe('failed');
    expect(stored.error).toBe('AI_NOT_CONFIGURED');
    expect(adapter.runCalls).toBe(0);
  });

  it('bendras biudžetas blokuoja dar prieš kvietimą ir rezervacijos nelieka', async () => {
    const spent = await createLabFixture({ costMicroUsd: 4_900_000 });
    await context.prisma.experimentRun.update({
      where: { id: spent.runId },
      data: { status: 'succeeded' },
    });
    const fixture = await createLabFixture({ provider: 'openai' });
    const adapter = new FakeAdapter({ provider: 'openai', estimateMicroUsd: 200_000 });
    const processor = processorWith(adapter, {
      AI_ENABLED: true,
      OPENAI_API_KEY: 'sk-test',
    });

    await processor.processRun(fixture.runId, 'request-1');

    const stored = await context.prisma.experimentRun.findUniqueOrThrow({
      where: { id: fixture.runId },
    });
    expect(stored.status).toBe('failed');
    expect(stored.error).toMatch(/^BUDGET_EXCEEDED/);
    expect(stored.costReservedMicroUsd).toBeNull();
    expect(adapter.runCalls).toBe(0);
  });

  it('prekės biudžetas blokuoja pakartotinį brangų bandymą', async () => {
    const fixture = await createLabFixture({ provider: 'openai' });
    const original = await context.prisma.experimentRun.update({
      where: { id: fixture.runId },
      data: { status: 'failed', costMicroUsd: 400_000, error: 'OPENAI_HTTP_500' },
    });
    const second = await context.prisma.experimentRun.create({
      data: {
        expItemId: fixture.expItemId,
        mode: 'C',
        attempt: 2,
        status: 'queued',
        provider: 'openai',
        modelId: 'gpt-6.2-sol',
        promptVersion: 'openai-intake-v1',
        parameters: {},
        inputSnapshot: original.inputSnapshot as Prisma.InputJsonValue,
      },
    });
    const adapter = new FakeAdapter({ provider: 'openai', estimateMicroUsd: 200_000 });
    const processor = processorWith(adapter, {
      AI_ENABLED: true,
      OPENAI_API_KEY: 'sk-test',
    });

    await processor.processRun(second.id, 'request-1');

    const stored = await context.prisma.experimentRun.findUniqueOrThrow({
      where: { id: second.id },
    });
    expect(stored.status).toBe('failed');
    expect(stored.error).toMatch(/^ITEM_BUDGET_EXCEEDED/);
    expect(adapter.runCalls).toBe(0);
  });

  it('vieno paleidimo sąmata viršija prekės lubas – blokuojama', async () => {
    const fixture = await createLabFixture({ provider: 'openai' });
    const adapter = new FakeAdapter({ provider: 'openai', estimateMicroUsd: 600_000 });
    const processor = processorWith(adapter, {
      AI_ENABLED: true,
      OPENAI_API_KEY: 'sk-test',
    });

    await processor.processRun(fixture.runId, 'request-1');

    const stored = await context.prisma.experimentRun.findUniqueOrThrow({
      where: { id: fixture.runId },
    });
    expect(stored.status).toBe('failed');
    expect(stored.error).toMatch(/^ITEM_BUDGET_EXCEEDED/);
    expect(adapter.runCalls).toBe(0);
  });
});

describe('biudžeto rezervacija ir kaštai', () => {
  it('rezervuoja sąmatą prieš kvietimą ir įrašo tikrą kaštą po jo', async () => {
    const fixture = await createLabFixture({ provider: 'openai' });
    const reservedDuringCall: (number | null)[] = [];
    const adapter = new FakeAdapter({
      provider: 'openai',
      estimateMicroUsd: 150_000,
      usage: {
        inputTokens: 10_000,
        cachedInputTokens: 0,
        outputTokens: 2_000,
        reasoningTokens: 500,
        searchCalls: 2,
        costMicroUsd: 55_000,
      },
      onRun: async () => {
        const row = await context.prisma.experimentRun.findUniqueOrThrow({
          where: { id: fixture.runId },
        });
        reservedDuringCall.push(row.costReservedMicroUsd);
      },
    });
    const processor = processorWith(adapter, {
      AI_ENABLED: true,
      OPENAI_API_KEY: 'sk-test',
    });

    await processor.processRun(fixture.runId, 'request-1');

    expect(reservedDuringCall).toEqual([150_000]);

    const stored = await context.prisma.experimentRun.findUniqueOrThrow({
      where: { id: fixture.runId },
    });
    expect(stored.status).toBe('succeeded');
    expect(stored.costReservedMicroUsd).toBeNull();
    expect(stored.costMicroUsd).toBe(55_000);
    expect(stored.inputTokens).toBe(10_000);
    expect(stored.outputTokens).toBe(2_000);
    expect(stored.reasoningTokens).toBe(500);
    expect(stored.searchCalls).toBe(2);
    expect(stored.provider).toBe('openai');
    expect(stored.modelId).toBe('fake-model');
    expect(stored.promptVersion).toBe('fake-prompt-v1');
    expect(stored.output).not.toBeNull();
    expect(stored.output && AiRunOutputSchema.parse(stored.output).isMock).toBe(false);

    const audit = await context.prisma.auditLog.findFirst({
      where: { action: 'lab.run_completed', entityId: fixture.runId },
    });
    const metadata = audit?.metadata as Record<string, unknown>;
    expect(metadata.costMicroUsd).toBe(55_000);
    expect(metadata.reservedMicroUsd).toBe(150_000);
  });

  it('vienu metu vykdomi run\'ai negali viršyti bendro biudžeto', async () => {
    const first = await createLabFixture({ provider: 'openai' });
    const second = await createLabFixture({ provider: 'openai' });

    let release: () => void = () => undefined;
    const gate = new Promise<void>((resolve) => {
      release = () => resolve();
    });
    let inFlight: () => void = () => undefined;
    const started = new Promise<void>((resolve) => {
      inFlight = () => resolve();
    });

    const adapter = new FakeAdapter({
      provider: 'openai',
      estimateMicroUsd: 3_000_000,
      gate,
      onRun: async () => {
        inFlight();
      },
    });
    const processor = processorWith(adapter, {
      AI_ENABLED: true,
      OPENAI_API_KEY: 'sk-test',
      AI_ITEM_BUDGET_MICRO_USD: 3_000_000,
      AI_TOTAL_BUDGET_MICRO_USD: 5_000_000,
    });

    const firstRun = processor.processRun(first.runId, 'request-1');
    await started;

    await processor.processRun(second.runId, 'request-2');
    const blocked = await context.prisma.experimentRun.findUniqueOrThrow({
      where: { id: second.runId },
    });
    expect(blocked.status).toBe('failed');
    expect(blocked.error).toMatch(/^BUDGET_EXCEEDED/);
    expect(blocked.costReservedMicroUsd).toBeNull();

    release();
    await firstRun;

    const succeeded = await context.prisma.experimentRun.findUniqueOrThrow({
      where: { id: first.runId },
    });
    expect(succeeded.status).toBe('succeeded');
    expect(succeeded.costReservedMicroUsd).toBeNull();
  });

  it('apaidrintas klaidos atvejis įrašo kaštą ir atlaisvina rezervaciją', async () => {
    const fixture = await createLabFixture({ provider: 'openai' });
    const usage: AiRunUsage = {
      inputTokens: 12_000,
      cachedInputTokens: 0,
      outputTokens: 3_000,
      reasoningTokens: 0,
      searchCalls: 1,
      costMicroUsd: 37_000,
    };
    const adapter = new FakeAdapter({
      provider: 'openai',
      estimateMicroUsd: 200_000,
      error: new AiProviderError('OPENAI_INVALID_MODEL_JSON', usage),
    });
    const processor = processorWith(adapter, {
      AI_ENABLED: true,
      OPENAI_API_KEY: 'sk-test',
    });

    await processor.processRun(fixture.runId, 'request-1');

    const stored = await context.prisma.experimentRun.findUniqueOrThrow({
      where: { id: fixture.runId },
    });
    expect(stored.status).toBe('failed');
    expect(stored.error).toBe('OPENAI_INVALID_MODEL_JSON');
    expect(stored.costMicroUsd).toBe(37_000);
    expect(stored.costReservedMicroUsd).toBeNull();
    expect(stored.output).toBeNull();
  });

  it('vykdomas run\'as antrą kartą neapdorojamas (apsauga nuo dvigubo mokėjimo)', async () => {
    const fixture = await createLabFixture({ status: 'succeeded' });
    const adapter = new FakeAdapter({ provider: 'openai' });
    const processor = processorWith(adapter, {
      AI_ENABLED: true,
      OPENAI_API_KEY: 'sk-test',
    });

    await processor.processRun(fixture.runId, 'request-1');
    expect(adapter.runCalls).toBe(0);

    await context.prisma.experimentRun.update({
      where: { id: fixture.runId },
      data: { status: 'running' },
    });
    await processor.processRun(fixture.runId, 'request-2');
    expect(adapter.runCalls).toBe(0);
  });
});
