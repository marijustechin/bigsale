import 'reflect-metadata';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Test } from '@nestjs/testing';
import {
  FastifyAdapter,
  type NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiEnv } from '@bigsale/config';
import { ErrorResponseSchema, HealthResponseSchema } from '@bigsale/contracts';
import { AppModule } from '../src/app.module';
import { configureApplication } from '../src/app.factory';
import { PrismaService } from '../src/database/prisma.service';

const TEST_ENV: ApiEnv = {
  NODE_ENV: 'test',
  APP_ENV: 'development',
  LOG_LEVEL: 'silent',
  APP_VERSION: '0.1.0-test',
  DATABASE_URL: 'postgresql://test:test@127.0.0.1:5432/test',
  SESSION_SECRET: 'test-secret-test-secret-test-secret-1234',
  AI_ENABLED: false,
  LLM_MODEL: 'gpt-6.2-sol',
  PORT: 3001,
  API_HOST: '127.0.0.1',
  ALLOWED_ORIGINS: ['http://localhost:3000'],
  UPLOAD_DIR: join(tmpdir(), 'bigsale-health-test-uploads'),
};

const queryRaw = vi.fn();
const queueOverride = {
  sendMediaProcess: vi.fn(async () => undefined),
  sendExperimentRun: vi.fn(async () => undefined),
};

async function createTestApplication(): Promise<NestFastifyApplication> {
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule.forRoot(TEST_ENV, { queueOverride })],
  })
    .overrideProvider(PrismaService)
    .useValue({ $queryRaw: queryRaw })
    .compile();

  const app = moduleRef.createNestApplication<NestFastifyApplication>(
    new FastifyAdapter({ logger: false, genReqId: () => 'test-request-id' }),
    { logger: false },
  );
  configureApplication(app);
  await app.init();
  await app.getHttpAdapter().getInstance().ready();
  return app;
}

describe('GET /api/health', () => {
  let app: NestFastifyApplication;

  beforeEach(async () => {
    queryRaw.mockReset();
    app = await createTestApplication();
  });

  afterEach(async () => {
    await app.close();
  });

  it('grąžina 200 ir db ok, kai DB atsako', async () => {
    queryRaw.mockResolvedValue([{ '?column?': 1 }]);

    const response = await app.inject({ method: 'GET', url: '/api/health' });
    const body = HealthResponseSchema.parse(response.json());

    expect(response.statusCode).toBe(200);
    expect(response.headers['x-request-id']).toBe('test-request-id');
    expect(body.status).toBe('ok');
    expect(body.db).toBe('ok');
    expect(body.version).toBe('0.1.0-test');
  });

  it('grąžina db fail, kai DB nepasiekiama', async () => {
    queryRaw.mockRejectedValue(new Error('connection refused'));

    const response = await app.inject({ method: 'GET', url: '/api/health' });
    const body = HealthResponseSchema.parse(response.json());

    expect(response.statusCode).toBe(200);
    expect(body.db).toBe('fail');
  });

  it('live endpointas DB netikrina', async () => {
    const response = await app.inject({ method: 'GET', url: '/api/health/live' });

    expect(response.statusCode).toBe(200);
    expect(queryRaw).not.toHaveBeenCalled();
  });

  it('nežinomas maršrutas grąžina struktūruotą klaidą', async () => {
    const response = await app.inject({ method: 'GET', url: '/api/nope' });
    const body = ErrorResponseSchema.parse(response.json());

    expect(response.statusCode).toBe(404);
    expect(body.error.requestId).toBe('test-request-id');
    expect(body.error.code).toBe('NOT_FOUND');
  });
});
