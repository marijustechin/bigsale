import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { AiMemorySchema, ErrorResponseSchema } from '@bigsale/contracts';
import {
  TEST_ORIGIN,
  createTestContext,
  login,
  resetDatabase,
  seedAdmin,
  type TestContext,
} from './helpers/test-app';

let context: TestContext;

beforeAll(async () => {
  context = await createTestContext();
});

afterAll(async () => {
  await context.app.close();
});

beforeEach(async () => {
  await resetDatabase(context.prisma);
  await seedAdmin(context.prisma);
});

describe('/api/admin/settings/ai-memory', () => {
  it('be sesijos → 401', async () => {
    const response = await context.app.inject({
      method: 'GET',
      url: '/api/admin/settings/ai-memory',
    });
    expect(response.statusCode).toBe(401);
  });

  it('grąžina tuščią atmintį, kol ji nenustatyta', async () => {
    const cookie = await login(context.app);
    const response = await context.app.inject({
      method: 'GET',
      url: '/api/admin/settings/ai-memory',
      headers: { cookie },
    });
    expect(response.statusCode).toBe(200);
    expect(AiMemorySchema.parse(response.json())).toEqual({ aiMemory: '' });
  });

  it('išsaugo ir iš karto grąžina tą patį tekstą', async () => {
    const cookie = await login(context.app);
    const aiMemory = 'Visada nurodyk dydį centimetrais.\nNerašyk „premium“.';
    const saved = await context.app.inject({
      method: 'PUT',
      url: '/api/admin/settings/ai-memory',
      headers: { cookie, origin: TEST_ORIGIN, 'content-type': 'application/json' },
      payload: { aiMemory },
    });
    expect(saved.statusCode).toBe(200);
    expect(AiMemorySchema.parse(saved.json())).toEqual({ aiMemory });

    const read = await context.app.inject({
      method: 'GET',
      url: '/api/admin/settings/ai-memory',
      headers: { cookie },
    });
    expect(AiMemorySchema.parse(read.json())).toEqual({ aiMemory });

    const audit = await context.prisma.auditLog.findFirstOrThrow({
      where: { action: 'settings.ai_memory_updated' },
    });
    expect(audit.metadata).toEqual({ length: aiMemory.length });
  });

  it('atmeta per ilgą tekstą', async () => {
    const cookie = await login(context.app);
    const response = await context.app.inject({
      method: 'PUT',
      url: '/api/admin/settings/ai-memory',
      headers: { cookie, origin: TEST_ORIGIN, 'content-type': 'application/json' },
      payload: { aiMemory: 'x'.repeat(20_001) },
    });
    expect(response.statusCode).toBe(400);
    expect(ErrorResponseSchema.parse(response.json()).error.code).toBe('VALIDATION_ERROR');
  });
});
