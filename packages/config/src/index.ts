import { z } from 'zod';

const nodeEnvSchema = z.enum(['development', 'test', 'production']).default('development');

const logLevelSchema = z
  .enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'])
  .default('info');

const booleanFromString = z
  .enum(['true', 'false'])
  .transform((value) => value === 'true')
  .default(false);

const postgresUrlSchema = z
  .string()
  .min(1, 'DATABASE_URL yra privalomas')
  .refine(
    (value) => value.startsWith('postgresql://') || value.startsWith('postgres://'),
    'DATABASE_URL turi būti PostgreSQL prisijungimo URL',
  );

const serverEnvBase = z.object({
  NODE_ENV: nodeEnvSchema,
  LOG_LEVEL: logLevelSchema,
  APP_VERSION: z.string().min(1).default('0.1.0'),
  DATABASE_URL: postgresUrlSchema,
  SESSION_SECRET: z.string().min(1, 'SESSION_SECRET yra privalomas'),
  AI_ENABLED: booleanFromString,
  LLM_MODEL: z.string().min(1).default('gpt-6.2-sol'),
});

type ServerEnvBase = z.infer<typeof serverEnvBase>;

function applyProductionSecretPolicy(
  env: ServerEnvBase,
  ctx: z.RefinementCtx,
): void {
  if (env.NODE_ENV === 'production' && env.SESSION_SECRET.length < 32) {
    ctx.addIssue({
      code: 'custom',
      path: ['SESSION_SECRET'],
      message: 'SESSION_SECRET turi būti bent 32 simbolių ilgio produkcijoje',
    });
  }
}

export const serverEnvSchema = serverEnvBase.superRefine(applyProductionSecretPolicy);

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export const apiEnvSchema = serverEnvBase
  .extend({
    PORT: z.coerce.number().int().min(1).max(65535).default(3001),
  })
  .superRefine(applyProductionSecretPolicy);

export type ApiEnv = z.infer<typeof apiEnvSchema>;

export const workerEnvSchema = serverEnvSchema;

export type WorkerEnv = z.infer<typeof workerEnvSchema>;

export const webEnvSchema = z.object({
  NODE_ENV: nodeEnvSchema,
  API_URL: z
    .string()
    .min(1, 'API_URL yra privalomas')
    .default('http://localhost:3001')
    .refine((value) => {
      try {
        new URL(value);
        return true;
      } catch {
        return false;
      }
    }, 'API_URL turi būti pilnas URL'),
});

export type WebEnv = z.infer<typeof webEnvSchema>;

function formatIssues(label: string, error: z.ZodError): string {
  const details = error.issues
    .map((issue) => `${issue.path.join('.') || '(root)'}: ${issue.message}`)
    .join('; ');
  return `${label} aplinkos klaida: ${details}`;
}

function parseEnv<TSchema extends z.ZodType>(
  label: string,
  schema: TSchema,
  source: NodeJS.ProcessEnv,
): z.infer<TSchema> {
  const result = schema.safeParse(source);
  if (!result.success) {
    throw new Error(formatIssues(label, result.error));
  }
  return result.data;
}

export function loadServerEnv(source: NodeJS.ProcessEnv = process.env): ServerEnv {
  return parseEnv('Serverio', serverEnvSchema, source);
}

export function loadApiEnv(source: NodeJS.ProcessEnv = process.env): ApiEnv {
  return parseEnv('API', apiEnvSchema, source);
}

export function loadWorkerEnv(source: NodeJS.ProcessEnv = process.env): WorkerEnv {
  return parseEnv('Worker', workerEnvSchema, source);
}

export function loadWebEnv(source: NodeJS.ProcessEnv = process.env): WebEnv {
  return parseEnv('Web', webEnvSchema, source);
}
