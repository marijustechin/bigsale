import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { AiRunOutputSchema, buildExperimentInputSnapshot } from '@bigsale/contracts';
import type { Prisma } from '@bigsale/db';
import { ExperimentProcessorService } from '../src/experiment/experiment-processor.service';
import { MockAiAdapter } from '../src/experiment/mock-adapter';
import type { ExperimentRunInput } from '../src/experiment/ai-adapter';
import {
  createAdmin,
  createWorkerTestContext,
  resetWorkerDatabase,
  type WorkerTestContext,
} from './helpers/test-context';

let context: WorkerTestContext;
let processor: ExperimentProcessorService;
const adapter = new MockAiAdapter();

interface LabFixture {
  expItemId: string;
  runId: string;
  mode: 'A' | 'B' | 'C';
}

async function createLabFixture(
  options: {
    mode?: 'A' | 'B' | 'C';
    snapshotOverride?: unknown;
    status?: 'queued' | 'succeeded';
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
      checksumSha256: 'checksum-0',
      sortOrder: 0,
      status: 'ready',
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
      provider: 'mock',
      modelId: 'mock-lab-model-v1',
      promptVersion: 'lab-mock-v1',
      parameters: { temperature: 0 },
      inputSnapshot: (options.snapshotOverride ?? snapshot) as Prisma.InputJsonValue,
    },
  });

  return { expItemId: expItem.id, runId: run.id, mode };
}

beforeAll(async () => {
  context = await createWorkerTestContext();
  processor = new ExperimentProcessorService(context.prisma, adapter);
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
    const first = await adapter.run(input);
    const second = await adapter.run(input);
    expect(second).toEqual(first);
  });

  it('skiriasi skirtingiems režimams', async () => {
    const a = await adapter.run(input);
    const b = await adapter.run({ ...input, mode: 'B' });
    expect(a.identification.confidence).toBe('low');
    expect(b.identification.confidence).toBe('medium');
    expect(a.attributes.length).toBe(1);
    expect(b.attributes.length).toBe(2);
  });

  it('neturi išgalvotų šaltinių, kainos ar saugos vėliavų', async () => {
    const output = AiRunOutputSchema.parse(await adapter.run(input));
    expect(output.isMock).toBe(true);
    expect(output.sources).toEqual([]);
    expect(output.priceSuggestion).toBeNull();
    expect(output.safetyFlags).toEqual([]);
    expect(output.attributes.every((attribute) => attribute.sourceUrl === null)).toBe(true);
    expect(output.warnings.join(' ')).toContain('Mock');
  });

  it('niekada nemini etalono modelio', async () => {
    const output = await adapter.run(input);
    expect(JSON.stringify(output)).not.toContain('Bosch');
  });
});

describe('experiment.run apdorojimas', () => {
  it('pažymi run\'ą succeeded ir įrašo output bei nulinius kaštus', async () => {
    const fixture = await createLabFixture({ mode: 'C' });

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
    expect(AiRunOutputSchema.parse(stored.output).isMock).toBe(true);

    const audit = await context.prisma.auditLog.findFirst({
      where: { action: 'lab.run_completed', entityId: fixture.runId },
    });
    expect(audit).not.toBeNull();
  });

  it('idempotentinis: pakartotinis job\'as neperrašo rezultato', async () => {
    const fixture = await createLabFixture();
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

  it('klaida pažymi failed ir nepaliečia kito run\'o', async () => {
    const broken = await createLabFixture({ snapshotOverride: { mode: 'X' } });
    const healthy = await createLabFixture({ mode: 'B' });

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
    await expect(
      processor.processRun('00000000-0000-4000-8000-000000000000', 'request-1'),
    ).resolves.toBeUndefined();
  });

  it('saugo input snapshot be etalono laukų', async () => {
    const fixture = await createLabFixture({ mode: 'A' });
    await processor.processRun(fixture.runId, 'request-1');

    const stored = await context.prisma.experimentRun.findUniqueOrThrow({
      where: { id: fixture.runId },
    });
    const snapshot = stored.inputSnapshot as Record<string, unknown>;
    expect(Object.keys(snapshot).sort()).toEqual(['mode', 'photos', 'promptVersion']);
    expect(JSON.stringify(snapshot)).not.toContain('Bosch');
  });
});
