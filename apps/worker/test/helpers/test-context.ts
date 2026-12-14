import { randomUUID } from 'node:crypto';
import { mkdir, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import type { WorkerEnv } from '@bigsale/config';
import { PrismaService } from '../../src/prisma.service';

export interface WorkerTestContext {
  env: WorkerEnv;
  prisma: PrismaService;
  uploadDir: string;
}

export async function createWorkerTestContext(): Promise<WorkerTestContext> {
  const databaseUrl = process.env.TEST_DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('TEST_DATABASE_URL is required for worker integration tests');
  }

  const uploadDir = resolve(process.cwd(), '..', '..', '.tmp', 'worker-test-uploads');
  await rm(uploadDir, { recursive: true, force: true });
  await mkdir(join(uploadDir, 'items'), { recursive: true });

  const env: WorkerEnv = {
    NODE_ENV: 'test',
    APP_ENV: 'development',
    LOG_LEVEL: 'silent',
    APP_VERSION: '0.1.0-test',
    DATABASE_URL: databaseUrl,
    SESSION_SECRET: 'test-only-hmac-key-0123456789abcdef0123456789',
    AI_ENABLED: false,
    LLM_MODEL: 'gpt-6.2-sol',
    UPLOAD_DIR: uploadDir,
    OPENAI_BASE_URL: 'https://api.openai.com/v1',
    AI_ITEM_BUDGET_USD: '0.50',
    AI_TOTAL_BUDGET_USD: '5.00',
    AI_ITEM_BUDGET_MICRO_USD: 500_000,
    AI_TOTAL_BUDGET_MICRO_USD: 5_000_000,
    AI_MAX_OUTPUT_TOKENS: 4_000,
    AI_MAX_SEARCH_CALLS: 3,
    AI_REASONING_EFFORT: 'low',
  };

  const prisma = new PrismaService(env);
  await prisma.$connect();

  return { env, prisma, uploadDir };
}

export async function resetWorkerDatabase(prisma: PrismaService): Promise<void> {
  await prisma.$executeRawUnsafe(
    'TRUNCATE TABLE "app_meta", "products", "exp_evaluations", "exp_runs", "exp_ground_truth", "exp_items", "audit_log", "admin_sessions", "intake_photos", "intake_items", "admin_users" RESTART IDENTITY CASCADE',
  );
}

export async function createAdmin(prisma: PrismaService): Promise<string> {
  const admin = await prisma.adminUser.create({
    data: {
      email: `worker-${randomUUID()}@bigsale.local`,
      passwordHash: '$argon2id$v=19$m=19456,t=2,p=1$dGVzdHNhbHQ$dGVzdGhhc2g',
    },
  });
  return admin.id;
}
