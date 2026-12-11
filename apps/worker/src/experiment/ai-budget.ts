/**
 * Cost model for one AI call. Prices follow `docs/research/AI-ECONOMICS.md` §3.1
 * (OpenAI `gpt-6.2-sol`): input $2.00 / 1M, cached input $0.10 / 1M, output
 * $10.00 / 1M, web search $10.00 / 1 000 calls.
 *
 * Everything is integer micro-USD: 1 USD = 1 000 000. Per-token micro-USD is
 * therefore the dollar price per 1M tokens.
 */
export const AI_PRICE_MICRO_USD = {
  inputPerMTokens: 2_000_000,
  cachedInputPerMTokens: 100_000,
  outputPerMTokens: 10_000_000,
  searchPerCall: 10_000,
} as const;

/**
 * Search result content is billed as input tokens and the model decides how much
 * of it to pull in, so the per-search allowance is deliberately generous. It
 * only makes the reservation an upper bound; the real cost comes from `usage`.
 */
export const SEARCH_CONTEXT_TOKENS_ALLOWANCE = 8_000;

/** Instructions, JSON schema and message framing are not counted char by char. */
export const TEXT_TOKEN_OVERHEAD = 500;

/** Conservative on purpose: fewer characters per token than English averages. */
const CHARS_PER_TOKEN = 3;

/** Assumed image size when a stored photo has no dimensions yet. */
const FALLBACK_IMAGE_SIDE = 2048;

export interface AiUsageLike {
  inputTokens: number;
  cachedInputTokens: number;
  outputTokens: number;
  searchCalls: number;
}

/** Prices one call from the provider's own `usage` payload. */
export function costMicroUsdFromUsage(usage: AiUsageLike): number {
  const cached = Math.max(0, Math.min(usage.cachedInputTokens, usage.inputTokens));
  const uncached = Math.max(0, usage.inputTokens - cached);
  const micro =
    (uncached * AI_PRICE_MICRO_USD.inputPerMTokens) / 1_000_000 +
    (cached * AI_PRICE_MICRO_USD.cachedInputPerMTokens) / 1_000_000 +
    (usage.outputTokens * AI_PRICE_MICRO_USD.outputPerMTokens) / 1_000_000 +
    usage.searchCalls * AI_PRICE_MICRO_USD.searchPerCall;
  return Math.round(micro);
}

/**
 * Upper bound of the image tokens for one photo: fit 2048 px, scale the shortest
 * side to 768 px, count 512 px tiles (85 base + 170 per tile).
 */
export function imageTokensEstimate(width: number, height: number): number {
  const safeWidth = Math.max(1, Math.floor(width));
  const safeHeight = Math.max(1, Math.floor(height));
  const fit = Math.min(1, 2048 / Math.max(safeWidth, safeHeight));
  let scaledWidth = safeWidth * fit;
  let scaledHeight = safeHeight * fit;
  const shortest = Math.min(scaledWidth, scaledHeight);
  if (shortest > 768) {
    const shrink = 768 / shortest;
    scaledWidth *= shrink;
    scaledHeight *= shrink;
  }
  const tiles = Math.ceil(scaledWidth / 512) * Math.ceil(scaledHeight / 512);
  return 85 + 170 * tiles;
}

/**
 * Worst-case cost of one request, derived from the exact request that will be
 * sent (photos, prompt length, hard output cap, search allowance). The budget
 * guard reserves this amount before the call; the provider cannot exceed the
 * output cap, so the reservation is a real ceiling and not an estimate of hope.
 */
export function estimateRunCostMicroUsd(params: {
  photos: { width: number | null; height: number | null }[];
  promptChars: number;
  maxOutputTokens: number;
  maxSearchCalls: number;
}): number {
  const imageTokens = params.photos.reduce(
    (sum, photo) =>
      sum +
      imageTokensEstimate(
        photo.width ?? FALLBACK_IMAGE_SIDE,
        photo.height ?? FALLBACK_IMAGE_SIDE,
      ),
    0,
  );
  const textTokens = Math.ceil(params.promptChars / CHARS_PER_TOKEN) + TEXT_TOKEN_OVERHEAD;
  const searchTokens = params.maxSearchCalls * SEARCH_CONTEXT_TOKENS_ALLOWANCE;
  return costMicroUsdFromUsage({
    inputTokens: imageTokens + textTokens + searchTokens,
    cachedInputTokens: 0,
    outputTokens: params.maxOutputTokens,
    searchCalls: params.maxSearchCalls,
  });
}
