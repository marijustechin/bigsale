import { randomUUID } from 'node:crypto';
import { mkdir, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import type { ApiEnv } from '@bigsale/config';
import { hashPassword } from '@bigsale/security';
import type { AppQueue } from '../../src/queue/queue.service';
import { PrismaService } from '../../src/database/prisma.service';
import { createApplication } from '../../src/app.factory';

export const ADMIN_EMAIL = 'admin@bigsale.local';
export const ADMIN_PASSWORD = 'bigsale-demo-admin-2026';
export const TEST_ORIGIN = 'http://localhost:3000';

export interface QueueState {
  sends: { itemId: string; requestId: string }[];
  experimentSends: { runId: string; requestId: string }[];
  failNext: boolean;
  failNextExperiment: boolean;
}

export interface TestContext {
  app: NestFastifyApplication;
  prisma: PrismaService;
  queue: QueueState;
  uploadDir: string;
}

function buildEnv(uploadDir: string): ApiEnv {
  const databaseUrl = process.env.TEST_DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('TEST_DATABASE_URL is required for API integration tests');
  }
  return {
    NODE_ENV: 'test',
    APP_ENV: 'development',
    LOG_LEVEL: 'silent',
    APP_VERSION: '0.1.0-test',
    DATABASE_URL: databaseUrl,
    SESSION_SECRET: 'test-only-hmac-key-0123456789abcdef0123456789',
    AI_ENABLED: false,
    LLM_MODEL: 'gpt-6.2-sol',
    PORT: 3001,
    API_HOST: '127.0.0.1',
    ALLOWED_ORIGINS: [TEST_ORIGIN],
    UPLOAD_DIR: uploadDir,
  };
}

export async function createTestContext(): Promise<TestContext> {
  const uploadDir = resolve(process.cwd(), '..', '..', '.tmp', 'api-test-uploads');
  await rm(uploadDir, { recursive: true, force: true });
  await mkdir(uploadDir, { recursive: true });

  const queue: QueueState = {
    sends: [],
    experimentSends: [],
    failNext: false,
    failNextExperiment: false,
  };
  const queueOverride: AppQueue = {
    sendMediaProcess: async (itemId, requestId) => {
      if (queue.failNext) {
        queue.failNext = false;
        throw new Error('queue unavailable');
      }
      queue.sends.push({ itemId, requestId });
    },
    sendExperimentRun: async (runId, requestId) => {
      if (queue.failNextExperiment) {
        queue.failNextExperiment = false;
        throw new Error('queue unavailable');
      }
      queue.experimentSends.push({ runId, requestId });
    },
  };

  const app = await createApplication(buildEnv(uploadDir), { queueOverride });
  await app.init();
  await app.getHttpAdapter().getInstance().ready();
  const prisma = app.get(PrismaService);

  return { app, prisma, queue, uploadDir };
}

export async function resetDatabase(prisma: PrismaService): Promise<void> {
  await prisma.$executeRawUnsafe(
    'TRUNCATE TABLE "app_meta", "products", "exp_evaluations", "exp_runs", "exp_ground_truth", "exp_items", "audit_log", "admin_sessions", "intake_photos", "intake_items", "admin_users" RESTART IDENTITY CASCADE',
  );
}

export async function seedAdmin(prisma: PrismaService): Promise<void> {
  const passwordHash = await hashPassword(ADMIN_PASSWORD);
  await prisma.adminUser.upsert({
    where: { email: ADMIN_EMAIL },
    create: { email: ADMIN_EMAIL, passwordHash },
    update: { passwordHash },
  });
}

export function extractCookie(response: {
  headers: Record<string, string | string[] | number | undefined>;
}): string {
  const header = response.headers['set-cookie'];
  const raw = Array.isArray(header) ? header[0] : header;
  if (raw === undefined || typeof raw === 'number') {
    throw new Error('Response did not set a session cookie');
  }
  return raw.split(';')[0] ?? '';
}

export async function login(app: NestFastifyApplication): Promise<string> {
  const response = await app.inject({
    method: 'POST',
    url: '/api/auth/login',
    headers: { origin: TEST_ORIGIN, 'content-type': 'application/json' },
    payload: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
  });
  if (response.statusCode !== 200) {
    throw new Error(`Login failed: ${response.statusCode} ${response.body}`);
  }
  return extractCookie(response);
}

export interface MultipartFilePart {
  filename: string;
  contentType: string;
  data: Buffer;
  fieldName?: string;
}

export interface MultipartFieldPart {
  name: string;
  value: string;
}

export function buildMultipart(
  parts: (MultipartFilePart | MultipartFieldPart)[],
): { payload: Buffer; contentType: string } {
  const boundary = `----bigsale${randomUUID().replace(/-/g, '')}`;
  const chunks: Buffer[] = [];

  for (const part of parts) {
    chunks.push(Buffer.from(`--${boundary}\r\n`));
    if ('filename' in part) {
      chunks.push(
        Buffer.from(
          `Content-Disposition: form-data; name="${part.fieldName ?? 'photos'}"; filename="${part.filename}"\r\n`,
        ),
      );
      chunks.push(Buffer.from(`Content-Type: ${part.contentType}\r\n\r\n`));
      chunks.push(part.data);
      chunks.push(Buffer.from('\r\n'));
    } else {
      chunks.push(Buffer.from(`Content-Disposition: form-data; name="${part.name}"\r\n\r\n`));
      chunks.push(Buffer.from(part.value));
      chunks.push(Buffer.from('\r\n'));
    }
  }

  chunks.push(Buffer.from(`--${boundary}--\r\n`));
  return {
    payload: Buffer.concat(chunks),
    contentType: `multipart/form-data; boundary=${boundary}`,
  };
}

export interface UploadOptions {
  cookie: string;
  photos: Buffer[];
  fields?: Record<string, string>;
  idempotencyKey?: string;
  contentType?: string;
  includeOrigin?: boolean;
}

export async function uploadItem(
  app: NestFastifyApplication,
  options: UploadOptions,
) {
  const parts: (MultipartFilePart | MultipartFieldPart)[] = [];
  for (const [name, value] of Object.entries(options.fields ?? {})) {
    parts.push({ name, value });
  }
  options.photos.forEach((data, index) => {
    parts.push({ filename: `photo-${index}.jpg`, contentType: 'image/jpeg', data });
  });
  const { payload, contentType } = buildMultipart(parts);

  const headers: Record<string, string> = {
    cookie: options.cookie,
    'content-type': options.contentType ?? contentType,
    'idempotency-key': options.idempotencyKey ?? randomUUID(),
  };
  if (options.includeOrigin !== false) {
    headers.origin = TEST_ORIGIN;
  }

  return app.inject({ method: 'POST', url: '/api/admin/items', headers, payload });
}

export function tempUploadPath(uploadDir: string): string {
  return join(uploadDir, 'tmp');
}
