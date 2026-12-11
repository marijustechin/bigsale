import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { OPENAI_PROMPT_VERSION } from '@bigsale/contracts';
import { AutoIntakeService } from '../src/experiment/auto-intake.service';
import type { ExperimentProcessorService } from '../src/experiment/experiment-processor.service';
import {
  createAdmin,
  createWorkerTestContext,
  resetWorkerDatabase,
  type WorkerTestContext,
} from './helpers/test-context';

let context: WorkerTestContext;

interface ProcessedRun {
  runId: string;
  requestId: string;
}

function fakeProcessor(processed: ProcessedRun[]): ExperimentProcessorService {
  return {
    processRun: async (runId: string, requestId: string) => {
      processed.push({ runId, requestId });
    },
  } as unknown as ExperimentProcessorService;
}

async function createReadyIntake(): Promise<{ itemId: string; adminId: string }> {
  const adminId = await createAdmin(context.prisma);
  const item = await context.prisma.intakeItem.create({
    data: {
      createdBy: adminId,
      clientRequestId: randomUUID(),
      status: 'ready',
      barcode: '4770123456789',
      condition: 'good',
      physicalCheck: 'Dydis 42.',
      costCents: 1250,
    },
  });
  await context.prisma.intakePhoto.create({
    data: {
      itemId: item.id,
      storageKey: `items/${item.id}/p0/main.jpg`,
      mimeType: 'image/jpeg',
      bytes: 100,
      checksumSha256: 'checksum-auto-0',
      sortOrder: 0,
      status: 'ready',
    },
  });
  return { itemId: item.id, adminId };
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

describe('AutoIntakeService', () => {
  it('po nuotraukų paruošimo sukuria mode C run ir iškart jį vykdo', async () => {
    const { itemId } = await createReadyIntake();
    const processed: ProcessedRun[] = [];
    const service = new AutoIntakeService(
      context.prisma,
      { ...context.env, AI_ENABLED: true },
      fakeProcessor(processed),
    );

    await service.maybeProcess(itemId, 'request-auto-1');

    const experiment = await context.prisma.experimentItem.findUniqueOrThrow({
      where: { intakeItemId: itemId },
      include: { runs: true },
    });
    expect(experiment.runs).toHaveLength(1);
    const [run] = experiment.runs;
    expect(run?.mode).toBe('C');
    expect(run?.provider).toBe('openai');
    expect(run?.promptVersion).toBe(OPENAI_PROMPT_VERSION);
    expect(run?.status).toBe('queued');
    expect(processed).toEqual([{ runId: run?.id, requestId: 'request-auto-1' }]);
  });

  it('kai AI_ENABLED=false, jokio run nesukuriama', async () => {
    const { itemId } = await createReadyIntake();
    const processed: ProcessedRun[] = [];
    const service = new AutoIntakeService(
      context.prisma,
      { ...context.env, AI_ENABLED: false },
      fakeProcessor(processed),
    );

    await service.maybeProcess(itemId, 'request-auto-2');

    expect(await context.prisma.experimentItem.count()).toBe(0);
    expect(processed).toHaveLength(0);
  });

  it('esamo eksperimento nekartoja ir antro run nekuriama', async () => {
    const { itemId } = await createReadyIntake();
    const processed: ProcessedRun[] = [];
    const service = new AutoIntakeService(
      context.prisma,
      { ...context.env, AI_ENABLED: true },
      fakeProcessor(processed),
    );

    await service.maybeProcess(itemId, 'request-auto-3');
    await service.maybeProcess(itemId, 'request-auto-4');

    expect(await context.prisma.experimentRun.count()).toBe(1);
    expect(processed).toHaveLength(1);
  });
});
