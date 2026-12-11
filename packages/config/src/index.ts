import { z } from 'zod';

const nodeEnvSchema = z.enum(['development', 'test', 'production']).default('development');

/** `APP_ENV` drives security decisions (cookie flags, seed guards); `NODE_ENV` is the runtime mode. */
const appEnvSchema = z.enum(['development', 'production']).default('development');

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

/** Public development-only value documented in `.env.example`; refused in production. */
export const DEV_ONLY_DEMO_SESSION_SECRET = 'bigsale-dev-only-hmac-key-2026-12-10-a7f3';

const PLACEHOLDER_SECRET_VALUES = new Set([
  'secret',
  'password',
  'changeme',
  'change-me',
  'dev-placeholder',
  'dev-placeholder-not-a-secret-change-before-bs-003-auth',
  'placeholder',
  'your-secret',
  'session-secret',
]);

const PLACEHOLDER_SECRET_FRAGMENTS = ['change-me', 'changeme', 'dev-placeholder', 'your-secret'];

function isPlaceholderSecret(value: string): boolean {
  const normalized = value.trim().toLowerCase();
  return (
    PLACEHOLDER_SECRET_VALUES.has(normalized) ||
    PLACEHOLDER_SECRET_FRAGMENTS.some((fragment) => normalized.includes(fragment))
  );
}

const sessionSecretSchema = z
  .string()
  .min(1, 'SESSION_SECRET yra privalomas')
  .refine(
    (value) => value.length >= 32,
    'SESSION_SECRET turi būti bent 32 simbolių ilgio',
  )
  .refine(
    (value) => !isPlaceholderSecret(value),
    'SESSION_SECRET negali būti žinomas placeholderis',
  );

const serverEnvBase = z.object({
  NODE_ENV: nodeEnvSchema,
  APP_ENV: appEnvSchema,
  LOG_LEVEL: logLevelSchema,
  APP_VERSION: z.string().min(1).default('0.1.0'),
  DATABASE_URL: postgresUrlSchema,
  SESSION_SECRET: sessionSecretSchema,
  AI_ENABLED: booleanFromString,
  LLM_MODEL: z.string().min(1).default('gpt-6.2-sol'),
});

type ServerEnvBase = z.infer<typeof serverEnvBase>;

function applyEnvironmentSecretPolicy(env: ServerEnvBase, ctx: z.RefinementCtx): void {
  if (env.APP_ENV === 'production' && env.SESSION_SECRET === DEV_ONLY_DEMO_SESSION_SECRET) {
    ctx.addIssue({
      code: 'custom',
      path: ['SESSION_SECRET'],
      message: 'SESSION_SECRET negali būti demonstracinė DEV reikšmė produkcijoje',
    });
  }
}

const allowedOriginsSchema = z
  .string()
  .min(1, 'ALLOWED_ORIGINS yra privalomas')
  .transform((value) =>
    value
      .split(',')
      .map((origin) => origin.trim().replace(/\/+$/, ''))
      .filter((origin) => origin.length > 0),
  )
  .superRefine((origins, ctx) => {
    if (origins.length === 0) {
      ctx.addIssue({ code: 'custom', message: 'ALLOWED_ORIGINS turi bent vieną origin' });
      return;
    }
    for (const origin of origins) {
      let parsed: URL;
      try {
        parsed = new URL(origin);
      } catch {
        ctx.addIssue({ code: 'custom', message: `ALLOWED_ORIGINS: "${origin}" nėra URL` });
        continue;
      }
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        ctx.addIssue({
          code: 'custom',
          message: `ALLOWED_ORIGINS: "${origin}" turi būti http arba https`,
        });
      }
      if (parsed.pathname !== '/' || parsed.search || parsed.hash) {
        ctx.addIssue({
          code: 'custom',
          message: `ALLOWED_ORIGINS: "${origin}" turi būti tik origin be kelio`,
        });
      }
    }
  });

const uploadDirSchema = z.string().min(1).default('./uploads');

/** USD amount as written in `.env`, e.g. `0.50`. Converted to integer micro-USD. */
const usdAmountSchema = z
  .string()
  .trim()
  .regex(/^\d+(\.\d{1,6})?$/, 'Turi būti USD suma, pvz. 0.50')
  .default('0.50');

/** 1 USD = 1 000 000 micro-USD; money stays integer, never a float in the DB. */
export function usdToMicroUsd(value: string): number {
  const [whole = '0', fraction = ''] = value.split('.');
  const padded = `${fraction}000000`.slice(0, 6);
  return Number(whole) * 1_000_000 + Number(padded);
}

export const serverEnvSchema = serverEnvBase.superRefine(applyEnvironmentSecretPolicy);

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export const apiEnvSchema = serverEnvBase
  .extend({
    PORT: z.coerce.number().int().min(1).max(65535).default(3001),
    API_HOST: z.string().min(1).default('127.0.0.1'),
    ALLOWED_ORIGINS: allowedOriginsSchema,
    UPLOAD_DIR: uploadDirSchema,
  })
  .superRefine(applyEnvironmentSecretPolicy);

export type ApiEnv = z.infer<typeof apiEnvSchema>;

/**
 * Worker-only AI settings. The OpenAI key never reaches the API or the web
 * process: the adapter and every paid call live in the worker.
 */
const workerAiEnv = {
  OPENAI_API_KEY: z.string().trim().min(1).optional(),
  OPENAI_BASE_URL: z
    .string()
    .trim()
    .min(1)
    .default('https://api.openai.com/v1')
    .refine((value) => {
      try {
        new URL(value);
        return true;
      } catch {
        return false;
      }
    }, 'OPENAI_BASE_URL turi būti pilnas URL'),
  /** Hard ceiling for one item's processing (all runs of that item). */
  AI_ITEM_BUDGET_USD: usdAmountSchema.default('0.50'),
  /** Hard ceiling for the whole experiment; never exceeded by planned spend. */
  AI_TOTAL_BUDGET_USD: usdAmountSchema.default('5.00'),
  AI_MAX_OUTPUT_TOKENS: z.coerce.number().int().min(256).max(32_000).default(4_000),
  AI_MAX_SEARCH_CALLS: z.coerce.number().int().min(0).max(10).default(3),
  AI_REASONING_EFFORT: z.enum(['low', 'medium', 'high']).default('low'),
};

const workerEnvBase = serverEnvBase.extend({
  UPLOAD_DIR: uploadDirSchema,
  ...workerAiEnv,
});

export const workerEnvSchema = workerEnvBase.superRefine(applyEnvironmentSecretPolicy).transform(
  (env) => ({
    ...env,
    AI_ITEM_BUDGET_MICRO_USD: usdToMicroUsd(env.AI_ITEM_BUDGET_USD),
    AI_TOTAL_BUDGET_MICRO_USD: usdToMicroUsd(env.AI_TOTAL_BUDGET_USD),
  }),
);

export type WorkerEnv = z.infer<typeof workerEnvSchema>;

export type WorkerAiEnv = Pick<
  WorkerEnv,
  | 'AI_ENABLED'
  | 'LLM_MODEL'
  | 'OPENAI_API_KEY'
  | 'OPENAI_BASE_URL'
  | 'AI_ITEM_BUDGET_MICRO_USD'
  | 'AI_TOTAL_BUDGET_MICRO_USD'
  | 'AI_MAX_OUTPUT_TOKENS'
  | 'AI_MAX_SEARCH_CALLS'
  | 'AI_REASONING_EFFORT'
>;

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
