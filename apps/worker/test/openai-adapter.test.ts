import { mkdir, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { WorkerEnv } from '@bigsale/config';
import { AiRunOutputSchema } from '@bigsale/contracts';
import type { PrismaService } from '../src/prisma.service';
import { AiProviderError, type ExperimentRunInput } from '../src/experiment/ai-adapter';
import { OpenAiAiAdapter } from '../src/experiment/openai-adapter';

const uploadDir = resolve(process.cwd(), '..', '..', '.tmp', 'openai-adapter-test-uploads');
const storageKey = 'items/item-1/p0/main.jpg';
const photoId = '11111111-1111-4111-8111-111111111111';

function env(overrides: Partial<WorkerEnv> = {}): WorkerEnv {
  return {
    NODE_ENV: 'test',
    APP_ENV: 'development',
    LOG_LEVEL: 'silent',
    APP_VERSION: '0.1.0-test',
    DATABASE_URL: 'postgresql://test:test@localhost:5432/test',
    SESSION_SECRET: 'test-only-hmac-key-0123456789abcdef0123456789',
    AI_ENABLED: true,
    LLM_MODEL: 'gpt-6.2-sol',
    UPLOAD_DIR: uploadDir,
    OPENAI_API_KEY: 'sk-test-key',
    OPENAI_BASE_URL: 'https://api.openai.com/v1',
    AI_ITEM_BUDGET_USD: '0.50',
    AI_TOTAL_BUDGET_USD: '5.00',
    AI_ITEM_BUDGET_MICRO_USD: 500_000,
    AI_TOTAL_BUDGET_MICRO_USD: 5_000_000,
    AI_MAX_OUTPUT_TOKENS: 4_000,
    AI_MAX_SEARCH_CALLS: 3,
    AI_REASONING_EFFORT: 'low',
    ...overrides,
  };
}

interface StubPrisma {
  intakePhoto: { findMany: () => Promise<unknown> };
}

const prismaStub: StubPrisma = {
  intakePhoto: {
    findMany: async () => [
      { id: photoId, storageKey, mimeType: 'image/jpeg', width: 1600, height: 1600 },
    ],
  },
};

const runInput: ExperimentRunInput = {
  runId: 'run-1',
  expItemId: 'item-1',
  mode: 'C',
  promptVersion: 'openai-intake-v1',
  aiMemory: 'Visada rašyk trumpai ir pirkėjui suprantamai.',
  snapshot: {
    mode: 'C',
    promptVersion: 'openai-intake-v1',
    photos: [{ id: photoId, sortOrder: 0 }],
    barcode: '4770123456789',
    condition: 'good',
    physicalCheck: 'Veikia',
    costCents: 350,
  },
};

const MODEL_CARD = {
  title: 'Bosch TKA 3 virdulys',
  description: 'Nerūdijančio plieno virdulys su 1,7 l talpa.',
  category: 'Virtuvės technika',
  attributes: [
    {
      name: 'Talpa',
      value: '1,7 l',
      sourceUrl: 'https://example.com/bosch-tka3',
    },
  ],
  condition: 'Labai gera, matomi nedideli naudojimo ženklai.',
  identification: { model: 'TKA 3', manufacturer: 'Bosch', confidence: 'high' },
  priceSuggestion: { amountCents: 1899, sourceUrl: 'https://example.com/kaina' },
  safetyFlags: [],
  blockingIssue: null,
  sources: [],
  missingInformation: [],
  warnings: [],
};

function responsesPayload(card: unknown = MODEL_CARD): unknown {
  return {
    status: 'completed',
    output: [
      { type: 'web_search_call', id: 'ws_1', status: 'completed' },
      {
        type: 'message',
        role: 'assistant',
        content: [
          {
            type: 'output_text',
            text: JSON.stringify(card),
            annotations: [
              {
                type: 'url_citation',
                url: 'https://example.com/kosmetika',
                title: 'Puslapis apie kainas',
                start_index: 0,
                end_index: 6,
              },
              {
                type: 'url_citation',
                url: 'https://example.com/kosmetika',
                title: 'Dublikatas',
                start_index: 0,
                end_index: 6,
              },
            ],
          },
        ],
      },
    ],
    usage: {
      input_tokens: 12_000,
      input_tokens_details: { cached_tokens: 2_000 },
      output_tokens: 2_000,
      output_tokens_details: { reasoning_tokens: 800 },
    },
  };
}

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

interface Captured {
  url: string | null;
  body: Record<string, unknown> | null;
  headers: Record<string, string> | null;
}

function adapter(
  handler: (captured: Captured) => Promise<Response>,
  overrides: Partial<WorkerEnv> = {},
): { adapter: OpenAiAiAdapter; captured: Captured } {
  const captured: Captured = { url: null, body: null, headers: null };
  const fetchImpl = (async (url: string | URL | Request, init?: RequestInit) => {
    captured.url = String(url);
    captured.body = typeof init?.body === 'string' ? JSON.parse(init.body) : null;
    captured.headers = (init?.headers ?? {}) as Record<string, string>;
    return handler(captured);
  }) as typeof fetch;

  return {
    adapter: new OpenAiAiAdapter(prismaStub as unknown as PrismaService, env(overrides), fetchImpl),
    captured,
  };
}

beforeAll(async () => {
  await rm(uploadDir, { recursive: true, force: true });
  await mkdir(join(uploadDir, 'items', 'item-1', 'p0'), { recursive: true });
  await writeFile(join(uploadDir, 'items', 'item-1', 'p0', 'main.jpg'), Buffer.from('fake-image'));
});

afterAll(async () => {
  await rm(uploadDir, { recursive: true, force: true });
});

describe('OpenAiAiAdapter', () => {
  it('siunčia Responses API kvietimą su web_search, vaizdais ir JSON schema', async () => {
    const { adapter: instance, captured } = adapter(async () => jsonResponse(responsesPayload()));

    await instance.run(runInput);

    expect(captured.url).toBe('https://api.openai.com/v1/responses');
    expect(captured.headers?.authorization).toBe('Bearer sk-test-key');
    const body = captured.body;
    if (!body) {
      throw new Error('missing request body');
    }
    expect(body.model).toBe('gpt-6.2-sol');
    expect(body.store).toBe(false);
    expect(body.max_output_tokens).toBe(4_000);
    expect(body.tools).toEqual([{ type: 'web_search' }]);
    const text = body.text as { format: { type: string; strict: boolean; schema: unknown } };
    expect(text.format.type).toBe('json_schema');
    expect(text.format.strict).toBe(true);
    expect(body.instructions).toContain('Visada rašyk trumpai ir pirkėjui suprantamai.');

    const input = body.input as { role: string; content: { type: string; text?: string }[] }[];
    const content = input[0]?.content ?? [];
    expect(content.some((part) => part.type === 'input_image')).toBe(true);
    const promptText = content.find((part) => part.type === 'input_text')?.text ?? '';
    expect(promptText).toContain('4770123456789');
    expect(promptText).toContain('Žmogaus pastaba apie prekę');
    // The ground truth never enters the payload.
    expect(promptText).not.toContain('etalonas');
  });

  it('parsina kortelę, šaltinius ir kaštus iš usage', async () => {
    const { adapter: instance } = adapter(async () => jsonResponse(responsesPayload()));

    const result = await instance.run(runInput);

    expect(result.output.isMock).toBe(false);
    expect(result.output.title).toBe('Bosch TKA 3 virdulys');
    expect(result.output.priceSuggestion?.amountCents).toBe(1899);
    expect(result.output.missingInformation).toEqual([]);
    expect(result.output.sources).toHaveLength(1);
    expect(result.output.sources[0]?.url).toBe('https://example.com/kosmetika');
    expect(result.output.sources[0]?.quote).toBe('{"titl');

    expect(result.usage.searchCalls).toBe(1);
    expect(result.usage.inputTokens).toBe(12_000);
    expect(result.usage.cachedInputTokens).toBe(2_000);
    expect(result.usage.outputTokens).toBe(2_000);
    expect(result.usage.reasoningTokens).toBe(800);
    // 10 000 * $2/M + 2 000 * $0.10/M + 2 000 * $10/M + 1 * $0.01
    expect(result.usage.costMicroUsd).toBe(Math.round(20_000 + 200 + 20_000 + 10_000));
    expect(AiRunOutputSchema.safeParse(result.output).success).toBe(true);
  });

  it('grąžina missingInformation su konkrečiu klausimu', async () => {
    const card = {
      ...MODEL_CARD,
      priceSuggestion: null,
      missingInformation: [{ field: 'Dydis', question: 'Koks avalynės dydis?' }],
      warnings: ['Nuotrauka neryški'],
    };
    const { adapter: instance } = adapter(async () => jsonResponse(responsesPayload(card)));

    const result = await instance.run(runInput);

    expect(result.output.priceSuggestion).toBeNull();
    expect(result.output.missingInformation).toEqual([
      { field: 'Dydis', question: 'Koks avalynės dydis?' },
    ]);
    expect(result.output.warnings).toEqual(['Nuotrauka neryški']);
  });

  it('nepaleidžia kvietimo, kai AI_ENABLED=false', async () => {
    let called = 0;
    const { adapter: instance } = adapter(
      async () => {
        called += 1;
        return jsonResponse(responsesPayload());
      },
      { AI_ENABLED: false },
    );

    await expect(instance.run(runInput)).rejects.toThrow('AI_DISABLED');
    expect(called).toBe(0);
  });

  it('be rakto meta AI_NOT_CONFIGURED be tinklo', async () => {
    let called = 0;
    const { adapter: instance } = adapter(
      async () => {
        called += 1;
        return jsonResponse(responsesPayload());
      },
      { OPENAI_API_KEY: undefined },
    );

    await expect(instance.run(runInput)).rejects.toThrow('AI_NOT_CONFIGURED');
    expect(called).toBe(0);
  });

  it('HTTP klaida – AiProviderError be usage (nieko neužfiksuota)', async () => {
    const { adapter: instance } = adapter(
      async () => new Response('{"error":"nope"}', { status: 429 }),
    );

    await expect(instance.run(runInput)).rejects.toSatisfy(
      (error: unknown) =>
        error instanceof AiProviderError &&
        error.message.startsWith('OPENAI_HTTP_429') &&
        error.usage === null,
    );
  });

  it('netinkamas modelio JSON – klaida su usage, kad kaštas būtų įrašytas', async () => {
    const payload = {
      status: 'completed',
      output: [
        {
          type: 'message',
          content: [{ type: 'output_text', text: 'ne json' }],
        },
      ],
      usage: { input_tokens: 500, output_tokens: 100 },
    };
    const { adapter: instance } = adapter(async () => jsonResponse(payload));

    await expect(instance.run(runInput)).rejects.toSatisfy(
      (error: unknown) =>
        error instanceof AiProviderError &&
        error.message === 'OPENAI_INVALID_MODEL_JSON' &&
        error.usage !== null &&
        error.usage.costMicroUsd > 0,
    );
  });

  it('sutrumpintas atsakymas neužrašomas kaip sėkmė', async () => {
    const payload = {
      status: 'incomplete',
      incomplete_details: { reason: 'max_output_tokens' },
      output: [],
      usage: { input_tokens: 500, output_tokens: 4_000 },
    };
    const { adapter: instance } = adapter(async () => jsonResponse(payload));

    await expect(instance.run(runInput)).rejects.toSatisfy(
      (error: unknown) =>
        error instanceof AiProviderError && error.message.startsWith('OUTPUT_INCOMPLETE'),
    );
  });

  it('sąmata apskaičiuojama prieš kvietimą ir telpa į prekės biudžetą', async () => {
    const { adapter: instance } = adapter(async () => jsonResponse(responsesPayload()));

    const estimate = await instance.estimateCostMicroUsd(runInput);

    expect(estimate).toBeGreaterThan(0);
    expect(estimate).toBeLessThan(500_000);
  });
});
