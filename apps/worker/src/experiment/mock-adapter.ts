import { Injectable } from '@nestjs/common';
import type { AiRunOutput, ExperimentMode } from '@bigsale/contracts';
import {
  EXPERIMENT_MOCK_MODEL_ID,
  EXPERIMENT_MOCK_PROVIDER,
  EXPERIMENT_PROMPT_VERSION,
} from '@bigsale/contracts';
import {
  ZERO_USAGE,
  type AiAdapter,
  type AiRunResult,
  type ExperimentRunInput,
} from './ai-adapter';

/** Small stable string hash; the same experiment always yields the same mock. */
function hash(value: string): number {
  let result = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    result ^= value.charCodeAt(index);
    result = Math.imul(result, 16777619);
  }
  return Math.abs(result);
}

const CONFIDENCE_BY_MODE: Record<ExperimentMode, 'low' | 'medium' | 'high'> = {
  A: 'low',
  B: 'medium',
  C: 'high',
};

const ATTRIBUTE_COUNT_BY_MODE: Record<ExperimentMode, number> = {
  A: 1,
  B: 2,
  C: 3,
};

/**
 * Deterministic, explicitly fake adapter: no network, no key, no cost.
 * Every value is labelled MOCK, sources stay empty and no price is invented.
 */
@Injectable()
export class MockAiAdapter implements AiAdapter {
  readonly provider = EXPERIMENT_MOCK_PROVIDER;
  readonly modelId = EXPERIMENT_MOCK_MODEL_ID;
  readonly promptVersion = EXPERIMENT_PROMPT_VERSION;
  readonly requestParameters = { temperature: 0 };

  estimateCostMicroUsd(): Promise<number> {
    return Promise.resolve(0);
  }

  run(input: ExperimentRunInput): Promise<AiRunResult> {
    const seed = hash(`${input.expItemId}:${input.mode}:${input.promptVersion}`);
    const suffix = (seed % 0xffff).toString(16).toUpperCase().padStart(4, '0');
    const attributeCount = ATTRIBUTE_COUNT_BY_MODE[input.mode];

    const output: AiRunOutput = {
      isMock: true,
      title: null,
      identification: {
        model: `MOCK model ${suffix}`,
        manufacturer: 'MOCK gamintojas',
        confidence: CONFIDENCE_BY_MODE[input.mode],
      },
      attributes: Array.from({ length: attributeCount }, (_, index) => ({
        name: `MOCK atributas ${index + 1}`,
        value: `MOCK reikšmė ${index + 1}`,
        sourceUrl: null,
      })),
      description: `MOCK aprašymas (${suffix}). Tai testinis rezultatas, ne produkcijos duomenys.`,
      category: 'MOCK kategorija',
      condition: null,
      priceSuggestion: null,
      safetyFlags: [],
      blockingIssue: null,
      sources: [],
      missingInformation: [],
      warnings: ['Mock rezultatas, ne produkcijos duomenys'],
    };

    return Promise.resolve({ output, usage: ZERO_USAGE });
  }
}
