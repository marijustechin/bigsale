import { describe, expect, it } from 'vitest';
import {
  AI_PRICE_MICRO_USD,
  SEARCH_CONTEXT_TOKENS_ALLOWANCE,
  costMicroUsdFromUsage,
  estimateRunCostMicroUsd,
  imageTokensEstimate,
} from '../src/experiment/ai-budget';

describe('costMicroUsdFromUsage', () => {
  it('skaičiuoja kaštą iš tiekėjo usage, o ne iš spėjimo', () => {
    expect(
      costMicroUsdFromUsage({
        inputTokens: 1_000_000,
        cachedInputTokens: 0,
        outputTokens: 0,
        searchCalls: 0,
      }),
    ).toBe(AI_PRICE_MICRO_USD.inputPerMTokens);

    expect(
      costMicroUsdFromUsage({
        inputTokens: 0,
        cachedInputTokens: 0,
        outputTokens: 1_000_000,
        searchCalls: 0,
      }),
    ).toBe(AI_PRICE_MICRO_USD.outputPerMTokens);

    expect(
      costMicroUsdFromUsage({
        inputTokens: 1_000_000,
        cachedInputTokens: 1_000_000,
        outputTokens: 0,
        searchCalls: 0,
      }),
    ).toBe(AI_PRICE_MICRO_USD.cachedInputPerMTokens);

    expect(
      costMicroUsdFromUsage({
        inputTokens: 0,
        cachedInputTokens: 0,
        outputTokens: 0,
        searchCalls: 1,
      }),
    ).toBe(AI_PRICE_MICRO_USD.searchPerCall);
  });

  it('skaičiuoja cache dalį atskirai ir neigiamų nėra', () => {
    const withCache = costMicroUsdFromUsage({
      inputTokens: 1_000_000,
      cachedInputTokens: 900_000,
      outputTokens: 100_000,
      searchCalls: 2,
    });
    const expected =
      100_000 * 2 + 900_000 * 0.1 + 100_000 * 10 + 2 * AI_PRICE_MICRO_USD.searchPerCall;
    expect(withCache).toBe(Math.round(expected));

    expect(
      costMicroUsdFromUsage({
        inputTokens: 0,
        cachedInputTokens: 500,
        outputTokens: 0,
        searchCalls: 0,
      }),
    ).toBe(0);
  });

  it('tipinis 4 tūkst. įvesties / 1 tūkst. išvesties / 2 paieškos kvietimas kainuoja centus', () => {
    const micro = costMicroUsdFromUsage({
      inputTokens: 12_000,
      cachedInputTokens: 0,
      outputTokens: 2_500,
      searchCalls: 2,
    });
    expect(micro).toBeGreaterThan(40_000);
    expect(micro).toBeLessThan(500_000);
  });
});

describe('imageTokensEstimate', () => {
  it('1600x1600 nuotrauka – 4 plytelės', () => {
    expect(imageTokensEstimate(1600, 1600)).toBe(85 + 170 * 4);
  });

  it('maža nuotrauka – viena plytelė', () => {
    expect(imageTokensEstimate(200, 200)).toBe(85 + 170);
  });

  it('plati nuotrauka – daugiau plytelių', () => {
    expect(imageTokensEstimate(2048, 768)).toBe(85 + 170 * 8);
  });

  it('nežinomos dimensijos nenulaužia skaičiavimo', () => {
    expect(imageTokensEstimate(0, 0)).toBeGreaterThan(0);
  });
});

describe('estimateRunCostMicroUsd', () => {
  it('apima nuotraukas, tekstą, išvesties lubas ir paieškos rezervą', () => {
    const micro = estimateRunCostMicroUsd({
      photos: [{ width: 1600, height: 1600 }],
      promptChars: 3_000,
      maxOutputTokens: 4_000,
      maxSearchCalls: 3,
    });

    const imageTokens = 85 + 170 * 4;
    const textTokens = Math.ceil(3_000 / 3) + 500;
    const inputTokens = imageTokens + textTokens + 3 * SEARCH_CONTEXT_TOKENS_ALLOWANCE;
    const expected = costMicroUsdFromUsage({
      inputTokens,
      cachedInputTokens: 0,
      outputTokens: 4_000,
      searchCalls: 3,
    });
    expect(micro).toBe(expected);
  });

  it('daugiau nuotraukų ir paieškų – brangiau, bet visada po prekės lubų', () => {
    const one = estimateRunCostMicroUsd({
      photos: [{ width: 1600, height: 1600 }],
      promptChars: 2_000,
      maxOutputTokens: 4_000,
      maxSearchCalls: 1,
    });
    const many = estimateRunCostMicroUsd({
      photos: Array.from({ length: 8 }, () => ({ width: 2048, height: 1536 })),
      promptChars: 2_000,
      maxOutputTokens: 4_000,
      maxSearchCalls: 3,
    });
    expect(many).toBeGreaterThan(one);
    expect(many).toBeLessThan(500_000);
  });
});
