import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import {
  LabItemDetailSchema,
  LabItemsListResponseSchema,
  LabRunsResponseSchema,
  GroundTruthSchema,
  type LabItemDetail,
} from '@bigsale/contracts';
import { hashPassword } from '@bigsale/security';
import {
  ADMIN_EMAIL,
  TEST_ORIGIN,
  createTestContext,
  extractCookie,
  login,
  resetDatabase,
  seedAdmin,
  type TestContext,
} from './helpers/test-app';

let context: TestContext;
let cookie: string;
let adminId: string;

const GROUND_TRUTH = {
  model: 'Bosch TKA 3',
  manufacturer: 'Bosch',
  attributes: { galia: '1200 W' },
  condition: 'Gera',
  defects: 'Įbrėžimų ant korpuso',
  included: 'Filtrai',
  marketPriceCents: 2500,
  priceSources: [{ label: 'Skelbiu.lt', url: null }],
  safetyFlags: [],
  evaluator: 'Marijus',
};

function json<T>(response: { body: string }): T {
  return JSON.parse(response.body) as T;
}

function headers(extra: Record<string, string> = {}): Record<string, string> {
  return { cookie, origin: TEST_ORIGIN, 'content-type': 'application/json', ...extra };
}

async function createReadyIntake(
  options: {
    status?: 'ready' | 'processing';
    photoStatus?: 'ready' | 'pending';
    photoCount?: number;
    barcode?: string | null;
  } = {},
): Promise<{ id: string; photoIds: string[] }> {
  const item = await context.prisma.intakeItem.create({
    data: {
      createdBy: adminId,
      clientRequestId: randomUUID(),
      status: options.status ?? 'ready',
      barcode: options.barcode === undefined ? '4770123456789' : options.barcode,
      condition: 'good',
      physicalCheck: 'Įbrėžimų nėra, veikia',
      costCents: 350,
    },
  });
  const photoCount = options.photoCount ?? 2;
  const photoIds: string[] = [];
  for (let index = 0; index < photoCount; index += 1) {
    const photo = await context.prisma.intakePhoto.create({
      data: {
        itemId: item.id,
        storageKey: `items/${item.id}/p${index}/main.jpg`,
        mimeType: 'image/jpeg',
        bytes: 100,
        checksumSha256: `checksum-${index}`,
        sortOrder: index,
        status: options.photoStatus ?? 'ready',
      },
    });
    photoIds.push(photo.id);
  }
  return { id: item.id, photoIds };
}

async function createExperiment(intakeItemId: string): Promise<LabItemDetail> {
  const response = await context.app.inject({
    method: 'POST',
    url: '/api/admin/lab/items',
    headers: headers(),
    payload: JSON.stringify({ intakeItemId, category: 'virtuvės reikmenys' }),
  });
  expect(response.statusCode).toBe(201);
  return LabItemDetailSchema.parse(json(response));
}

async function lockGroundTruth(experimentId: string): Promise<void> {
  const saved = await context.app.inject({
    method: 'PUT',
    url: `/api/admin/lab/items/${experimentId}/ground-truth`,
    headers: headers(),
    payload: JSON.stringify(GROUND_TRUTH),
  });
  expect(saved.statusCode).toBe(200);

  const locked = await context.app.inject({
    method: 'POST',
    url: `/api/admin/lab/items/${experimentId}/ground-truth/lock`,
    headers: { cookie, origin: TEST_ORIGIN },
  });
  expect(locked.statusCode).toBe(200);
}

function startRuns(experimentId: string, modes: string[], cookieOverride?: string) {
  return context.app.inject({
    method: 'POST',
    url: `/api/admin/lab/items/${experimentId}/runs`,
    headers: cookieOverride ? { ...headers(), cookie: cookieOverride } : headers(),
    payload: JSON.stringify({ modes }),
  });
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
  const admin = await context.prisma.adminUser.findFirstOrThrow({ where: { email: ADMIN_EMAIL } });
  adminId = admin.id;
  context.queue.experimentSends.length = 0;
  context.queue.failNextExperiment = false;
  cookie = await login(context.app);
});

describe('POST /api/admin/lab/items', () => {
  it('sukuria eksperimentą tik iš paruoštos prekės', async () => {
    const intake = await createReadyIntake();
    const item = await createExperiment(intake.id);

    expect(item.status).toBe('draft');
    expect(item.category).toBe('virtuvės reikmenys');
    expect(item.titleHint).toBeNull();
    expect(item.photoCount).toBe(2);
    expect(item.intake.photos).toHaveLength(2);
    expect(item.groundTruth).toBeNull();
    expect(item.runs).toEqual([]);

    const audit = await context.prisma.auditLog.findFirst({
      where: { action: 'lab.item_created', entityId: item.id },
    });
    expect(audit).not.toBeNull();
  });

  it('atmeta neparuoštą prekę kodu INTAKE_ITEM_NOT_READY', async () => {
    const processing = await createReadyIntake({ status: 'processing' });
    const response = await context.app.inject({
      method: 'POST',
      url: '/api/admin/lab/items',
      headers: headers(),
      payload: JSON.stringify({ intakeItemId: processing.id, category: 'kita' }),
    });
    expect(response.statusCode).toBe(409);
    expect(json<{ error: { code: string } }>(response).error.code).toBe('INTAKE_ITEM_NOT_READY');

    const pendingPhoto = await createReadyIntake({ photoStatus: 'pending' });
    const second = await context.app.inject({
      method: 'POST',
      url: '/api/admin/lab/items',
      headers: headers(),
      payload: JSON.stringify({ intakeItemId: pendingPhoto.id, category: 'kita' }),
    });
    expect(second.statusCode).toBe(409);
  });

  it('neleidžia antro eksperimento tai pačiai prekei', async () => {
    const intake = await createReadyIntake();
    await createExperiment(intake.id);

    const response = await context.app.inject({
      method: 'POST',
      url: '/api/admin/lab/items',
      headers: headers(),
      payload: JSON.stringify({ intakeItemId: intake.id, category: 'kita' }),
    });
    expect(response.statusCode).toBe(409);
    expect(json<{ error: { code: string } }>(response).error.code).toBe('EXPERIMENT_ITEM_EXISTS');
  });

  it('reikalauja sesijos ir CSRF', async () => {
    const intake = await createReadyIntake();
    const anonymous = await context.app.inject({
      method: 'POST',
      url: '/api/admin/lab/items',
      headers: { origin: TEST_ORIGIN, 'content-type': 'application/json' },
      payload: JSON.stringify({ intakeItemId: intake.id, category: 'kita' }),
    });
    expect(anonymous.statusCode).toBe(401);

    const noOrigin = await context.app.inject({
      method: 'POST',
      url: '/api/admin/lab/items',
      headers: { cookie, 'content-type': 'application/json' },
      payload: JSON.stringify({ intakeItemId: intake.id, category: 'kita' }),
    });
    expect(noOrigin.statusCode).toBe(403);
  });

  it('kandidatai rodo tik paruoštas prekes be eksperimento', async () => {
    const available = await createReadyIntake();
    const used = await createReadyIntake();
    await createExperiment(used.id);
    await createReadyIntake({ status: 'processing' });

    const response = await context.app.inject({
      method: 'GET',
      url: '/api/admin/lab/candidates',
      headers: { cookie, origin: TEST_ORIGIN },
    });
    expect(response.statusCode).toBe(200);
    const body = json<{ items: { intakeItemId: string }[] }>(response);
    expect(body.items.map((item) => item.intakeItemId)).toEqual([available.id]);
  });

  it('sąrašą galima filtruoti pagal išvestą būseną', async () => {
    const intake = await createReadyIntake();
    const item = await createExperiment(intake.id);

    const draft = await context.app.inject({
      method: 'GET',
      url: '/api/admin/lab/items?status=draft',
      headers: { cookie, origin: TEST_ORIGIN },
    });
    expect(LabItemsListResponseSchema.parse(json(draft)).items.map((row) => row.id)).toEqual([
      item.id,
    ]);

    // Etalonas nebesprendžia būsenos – ją lemia paleidimai (BS-005 / D-040).
    await startRuns(item.id, ['C']);
    const running = await context.app.inject({
      method: 'GET',
      url: '/api/admin/lab/items?status=running',
      headers: { cookie, origin: TEST_ORIGIN },
    });
    expect(LabItemsListResponseSchema.parse(json(running)).items.map((row) => row.id)).toEqual([
      item.id,
    ]);

    const stillDraft = await context.app.inject({
      method: 'GET',
      url: '/api/admin/lab/items?status=draft',
      headers: { cookie, origin: TEST_ORIGIN },
    });
    expect(LabItemsListResponseSchema.parse(json(stillDraft)).items).toEqual([]);
  });
});

describe('etalonas ir užrakinimas', () => {
  it('išsaugo etaloną ir grąžina jį detalėje', async () => {
    const intake = await createReadyIntake();
    const item = await createExperiment(intake.id);

    const response = await context.app.inject({
      method: 'PUT',
      url: `/api/admin/lab/items/${item.id}/ground-truth`,
      headers: headers(),
      payload: JSON.stringify(GROUND_TRUTH),
    });
    expect(response.statusCode).toBe(200);
    const saved = GroundTruthSchema.parse(json(response));
    expect(saved.lockedAt).toBeNull();
    expect(saved.model).toBe('Bosch TKA 3');

    const detail = await context.app.inject({
      method: 'GET',
      url: `/api/admin/lab/items/${item.id}`,
      headers: { cookie, origin: TEST_ORIGIN },
    });
    const parsed = LabItemDetailSchema.parse(json(detail));
    expect(parsed.groundTruth?.marketPriceCents).toBe(2500);
    expect(parsed.groundTruth?.attributes).toEqual({ galia: '1200 W' });
  });

  it('užraktina etaloną ir po to jo nebegalima keisti', async () => {
    const intake = await createReadyIntake();
    const item = await createExperiment(intake.id);
    await lockGroundTruth(item.id);

    const stored = await context.prisma.experimentGroundTruth.findUniqueOrThrow({
      where: { expItemId: item.id },
    });
    expect(stored.lockedAt).not.toBeNull();

    const secondLock = await context.app.inject({
      method: 'POST',
      url: `/api/admin/lab/items/${item.id}/ground-truth/lock`,
      headers: { cookie, origin: TEST_ORIGIN },
    });
    expect(secondLock.statusCode).toBe(409);
    expect(json<{ error: { code: string } }>(secondLock).error.code).toBe(
      'GROUND_TRUTH_ALREADY_LOCKED',
    );

    const update = await context.app.inject({
      method: 'PUT',
      url: `/api/admin/lab/items/${item.id}/ground-truth`,
      headers: headers(),
      payload: JSON.stringify({ ...GROUND_TRUTH, model: 'Kitas modelis' }),
    });
    expect(update.statusCode).toBe(409);

    const audit = await context.prisma.auditLog.findFirst({
      where: { action: 'lab.ground_truth_locked', entityId: item.id },
    });
    expect(audit).not.toBeNull();
  });

  it('leidžia paleisti AI be etalono (etalonas ne vartai)', async () => {
    const intake = await createReadyIntake();
    const item = await createExperiment(intake.id);

    const response = await startRuns(item.id, ['C']);
    expect(response.statusCode).toBe(202);
    const runs = LabRunsResponseSchema.parse(json(response)).runs;
    expect(runs).toHaveLength(1);
    expect(runs[0]?.status).toBe('queued');
  });
});

describe('A/B/C paleidimai', () => {
  it('paleidžia visus tris režimus vienu veiksmu ir izoliuoja įvestį', async () => {
    const intake = await createReadyIntake();
    const item = await createExperiment(intake.id);

    const response = await startRuns(item.id, ['A', 'B', 'C']);
    expect(response.statusCode).toBe(202);
    const runs = LabRunsResponseSchema.parse(json(response)).runs;
    expect(runs).toHaveLength(3);
    expect(runs.map((run) => run.mode)).toEqual(['A', 'B', 'C']);
    expect(runs.every((run) => run.status === 'queued')).toBe(true);
    expect(runs.every((run) => run.attempt === 1)).toBe(true);
    expect(runs.every((run) => run.provider === 'mock')).toBe(true);
    expect(runs.every((run) => run.promptVersion === 'lab-mock-v1')).toBe(true);

    const [runA, runB, runC] = runs;
    if (!runA || !runB || !runC) {
      throw new Error('missing runs');
    }
    expect(Object.keys(runA.inputSnapshot).sort()).toEqual(['mode', 'photos', 'promptVersion']);
    expect(runB.inputSnapshot.barcode).toBe('4770123456789');
    expect(runB.inputSnapshot.costCents).toBeUndefined();
    expect(runC.inputSnapshot.costCents).toBe(350);
    expect(runC.inputSnapshot.condition).toBe('good');
    expect(runC.inputSnapshot.physicalCheck).toBe('Įbrėžimų nėra, veikia');

    const photoSets = runs.map((run) =>
      run.inputSnapshot.photos.map((photo) => photo.id).sort(),
    );
    expect(photoSets[0]).toEqual(photoSets[1]);
    expect(photoSets[1]).toEqual(photoSets[2]);
    expect(photoSets[0]).toEqual([...intake.photoIds].sort());

    const serialized = JSON.stringify(runs.map((run) => run.inputSnapshot));
    expect(serialized).not.toContain('Bosch TKA 3');
    expect(serialized).not.toContain('marketPriceCents');
    expect(serialized).not.toContain('groundTruth');

    expect(context.queue.experimentSends.map((send) => send.runId).sort()).toEqual(
      runs.map((run) => run.id).sort(),
    );

    const started = await context.prisma.auditLog.count({
      where: { action: 'lab.run_started', entityId: { in: runs.map((run) => run.id) } },
    });
    expect(started).toBe(3);
  });

  it('pakartotinis paleidimas sukuria naują bandymą ir neperrašo istorijos', async () => {
    const intake = await createReadyIntake();
    const item = await createExperiment(intake.id);

    const first = LabRunsResponseSchema.parse(json(await startRuns(item.id, ['A']))).runs[0];
    if (!first) {
      throw new Error('missing run');
    }
    const before = await context.prisma.experimentRun.findUniqueOrThrow({
      where: { id: first.id },
    });

    const second = LabRunsResponseSchema.parse(json(await startRuns(item.id, ['A']))).runs;
    expect(second).toHaveLength(1);
    expect(second[0]?.attempt).toBe(2);
    expect(second[0]?.id).not.toBe(first.id);

    const after = await context.prisma.experimentRun.findUniqueOrThrow({
      where: { id: first.id },
    });
    expect(after.status).toBe(before.status);
    expect(after.inputSnapshot).toEqual(before.inputSnapshot);
    expect(after.attempt).toBe(1);
  });

  it('eilės klaida pažymi run\'ą failed, o kiti lieka', async () => {
    const intake = await createReadyIntake();
    const item = await createExperiment(intake.id);

    context.queue.failNextExperiment = true;
    const runs = LabRunsResponseSchema.parse(json(await startRuns(item.id, ['A', 'B']))).runs;
    expect(runs.find((run) => run.mode === 'A')?.status).toBe('failed');
    expect(runs.find((run) => run.mode === 'A')?.error).toBe('ENQUEUE_FAILED');
    expect(runs.find((run) => run.mode === 'B')?.status).toBe('queued');
  });

  it('režimai nesikartoja ir užklausa validuojama', async () => {
    const intake = await createReadyIntake();
    const item = await createExperiment(intake.id);

    const response = await startRuns(item.id, ['A', 'A']);
    expect(response.statusCode).toBe(400);
  });
});

describe('vertinimas', () => {
  const evaluation = {
    verdict: 'CORRECTION_REQUIRED',
    commercialScore: 4,
    lithuanianScore: 5,
    identificationOk: true,
    attributesOk: false,
    priceOk: false,
    criticalFactualErrors: [],
    criticalSafetyErrors: [],
    noncriticalErrors: ['Neįvardytas modelio numeris'],
    notes: 'Bendrai naudinga, reikia taisymo.',
    evaluator: 'Marijus',
  };

  it('atmeta nebaigtą run\'ą kodu RUN_NOT_EVALUABLE', async () => {
    const intake = await createReadyIntake();
    const item = await createExperiment(intake.id);
    const run = LabRunsResponseSchema.parse(json(await startRuns(item.id, ['A']))).runs[0];
    if (!run) {
      throw new Error('missing run');
    }

    const response = await context.app.inject({
      method: 'PUT',
      url: `/api/admin/lab/runs/${run.id}/evaluation`,
      headers: headers(),
      payload: JSON.stringify(evaluation),
    });
    expect(response.statusCode).toBe(409);
    expect(json<{ error: { code: string } }>(response).error.code).toBe('RUN_NOT_EVALUABLE');
  });

  it('išsaugo ir atnaujina vertinimą sėkmingam run\'ui', async () => {
    const intake = await createReadyIntake();
    const item = await createExperiment(intake.id);
    const run = LabRunsResponseSchema.parse(json(await startRuns(item.id, ['C']))).runs[0];
    if (!run) {
      throw new Error('missing run');
    }

    await context.prisma.experimentRun.update({
      where: { id: run.id },
      data: {
        status: 'succeeded',
        output: {
          isMock: true,
          identification: { model: 'MOCK model 1A2B', manufacturer: null, confidence: 'high' },
          attributes: [],
          description: 'MOCK aprašymas',
          category: null,
          condition: null,
          priceSuggestion: null,
          safetyFlags: [],
          sources: [],
          warnings: ['Mock rezultatas, ne produkcijos duomenys'],
        },
        durationMs: 1,
        inputTokens: 0,
        outputTokens: 0,
        reasoningTokens: 0,
        searchCalls: 0,
        costMicroUsd: 0,
      },
    });

    const saved = await context.app.inject({
      method: 'PUT',
      url: `/api/admin/lab/runs/${run.id}/evaluation`,
      headers: headers(),
      payload: JSON.stringify(evaluation),
    });
    expect(saved.statusCode).toBe(200);

    const updated = await context.app.inject({
      method: 'PUT',
      url: `/api/admin/lab/runs/${run.id}/evaluation`,
      headers: headers(),
      payload: JSON.stringify({ ...evaluation, verdict: 'REJECT' }),
    });
    expect(updated.statusCode).toBe(200);

    const stored = await context.prisma.experimentEvaluation.findMany({
      where: { runId: run.id },
    });
    expect(stored).toHaveLength(1);
    expect(stored[0]?.verdict).toBe('REJECT');
    expect(stored[0]?.criticalFactualErrors).toEqual([]);

    const audit = await context.prisma.auditLog.count({
      where: { action: 'lab.evaluation_saved', entityId: run.id },
    });
    expect(audit).toBe(2);
  });

  it('validuoja balus', async () => {
    const intake = await createReadyIntake();
    const item = await createExperiment(intake.id);
    const run = LabRunsResponseSchema.parse(json(await startRuns(item.id, ['A']))).runs[0];
    if (!run) {
      throw new Error('missing run');
    }
    await context.prisma.experimentRun.update({
      where: { id: run.id },
      data: { status: 'succeeded' },
    });

    const response = await context.app.inject({
      method: 'PUT',
      url: `/api/admin/lab/runs/${run.id}/evaluation`,
      headers: headers(),
      payload: JSON.stringify({ ...evaluation, commercialScore: 9 }),
    });
    expect(response.statusCode).toBe(400);
    expect(json<{ error: { code: string } }>(response).error.code).toBe('VALIDATION_ERROR');
  });
});

describe('priėmimas ir pastaba', () => {
  const CONTRACT_OUTPUT = {
    isMock: false,
    title: 'Bosch TKA 3 virdulys',
    identification: { model: 'TKA 3', manufacturer: 'Bosch', confidence: 'high' },
    attributes: [{ name: 'Talpa', value: '1,7 l', sourceUrl: 'https://example.com/tka3' }],
    description: 'Nerūdijančio plieno virdulys.',
    category: 'Virtuvės technika',
    condition: 'Labai gera',
    priceSuggestion: { amountCents: 1899, sourceUrl: 'https://example.com/kaina' },
    safetyFlags: [],
    sources: [{ url: 'https://example.com/kaina', title: 'Kaina', quote: '1899' }],
    missingInformation: [{ field: 'Dydis', question: 'Koks dydis?' }],
    warnings: [],
  };

  async function succeededRun(): Promise<{ runId: string; expItemId: string }> {
    const intake = await createReadyIntake();
    const item = await createExperiment(intake.id);
    const run = LabRunsResponseSchema.parse(json(await startRuns(item.id, ['C']))).runs[0];
    if (!run) {
      throw new Error('missing run');
    }
    await context.prisma.experimentRun.update({
      where: { id: run.id },
      data: {
        status: 'succeeded',
        output: CONTRACT_OUTPUT,
        finishedAt: new Date(),
        durationMs: 1234,
        inputTokens: 12_000,
        outputTokens: 2_000,
        reasoningTokens: 500,
        searchCalls: 2,
        costMicroUsd: 55_000,
      },
    });
    return { runId: run.id, expItemId: item.id };
  }

  it('priima rezultatą ir grąžina laukus sutartimi', async () => {
    const { runId, expItemId } = await succeededRun();

    const response = await context.app.inject({
      method: 'PUT',
      url: `/api/admin/lab/runs/${runId}/review`,
      headers: headers(),
      payload: JSON.stringify({ accepted: true, feedback: null }),
    });
    expect(response.statusCode).toBe(200);

    const detail = await context.app.inject({
      method: 'GET',
      url: `/api/admin/lab/items/${expItemId}`,
      headers: { cookie, origin: TEST_ORIGIN },
    });
    const parsed = LabItemDetailSchema.parse(json(detail));
    const run = parsed.runs.find((row) => row.id === runId);
    expect(run?.acceptedAt).not.toBeNull();
    expect(run?.feedback).toBeNull();
    expect(run?.output?.missingInformation[0]?.question).toBe('Koks dydis?');

    const audit = await context.prisma.auditLog.findFirst({
      where: { action: 'lab.run_reviewed', entityId: runId },
    });
    expect(audit).not.toBeNull();
  });

  it('išsaugo laisvą pastabą be priėmimo', async () => {
    const { runId } = await succeededRun();

    const response = await context.app.inject({
      method: 'PUT',
      url: `/api/admin/lab/runs/${runId}/review`,
      headers: headers(),
      payload: JSON.stringify({ accepted: false, feedback: '  Kaina per maža  ' }),
    });
    expect(response.statusCode).toBe(200);

    const stored = await context.prisma.experimentRun.findUniqueOrThrow({ where: { id: runId } });
    expect(stored.acceptedAt).toBeNull();
    expect(stored.feedback).toBe('Kaina per maža');
  });

  it('atmeta nebaigtą paleidimą kodu RUN_NOT_REVIEWABLE', async () => {
    const intake = await createReadyIntake();
    const item = await createExperiment(intake.id);
    const run = LabRunsResponseSchema.parse(json(await startRuns(item.id, ['C']))).runs[0];
    if (!run) {
      throw new Error('missing run');
    }

    const response = await context.app.inject({
      method: 'PUT',
      url: `/api/admin/lab/runs/${run.id}/review`,
      headers: headers(),
      payload: JSON.stringify({ accepted: true, feedback: null }),
    });
    expect(response.statusCode).toBe(409);
    expect(json<{ error: { code: string } }>(response).error.code).toBe('RUN_NOT_REVIEWABLE');
  });

  it('reikalauja sesijos ir CSRF', async () => {
    const { runId } = await succeededRun();

    const anonymous = await context.app.inject({
      method: 'PUT',
      url: `/api/admin/lab/runs/${runId}/review`,
      headers: { origin: TEST_ORIGIN, 'content-type': 'application/json' },
      payload: JSON.stringify({ accepted: true, feedback: null }),
    });
    expect(anonymous.statusCode).toBe(401);

    const noOrigin = await context.app.inject({
      method: 'PUT',
      url: `/api/admin/lab/runs/${runId}/review`,
      headers: { cookie, 'content-type': 'application/json' },
      payload: JSON.stringify({ accepted: true, feedback: null }),
    });
    expect(noOrigin.statusCode).toBe(403);
  });
});

describe('prieiga', () => {
  it('kitas adminas nemato svetimo eksperimento', async () => {
    const intake = await createReadyIntake();
    const item = await createExperiment(intake.id);

    const otherEmail = `other-${randomUUID()}@bigsale.local`;
    await context.prisma.adminUser.create({
      data: { email: otherEmail, passwordHash: await hashPassword('kitas-slaptazodis-2026') },
    });
    const loginResponse = await context.app.inject({
      method: 'POST',
      url: '/api/auth/login',
      headers: { origin: TEST_ORIGIN, 'content-type': 'application/json' },
      payload: { email: otherEmail, password: 'kitas-slaptazodis-2026' },
    });
    const otherCookie = extractCookie(loginResponse);

    const detail = await context.app.inject({
      method: 'GET',
      url: `/api/admin/lab/items/${item.id}`,
      headers: { cookie: otherCookie, origin: TEST_ORIGIN },
    });
    expect(detail.statusCode).toBe(404);

    const list = await context.app.inject({
      method: 'GET',
      url: '/api/admin/lab/items',
      headers: { cookie: otherCookie, origin: TEST_ORIGIN },
    });
    expect(LabItemsListResponseSchema.parse(json(list)).items).toEqual([]);
  });
});
