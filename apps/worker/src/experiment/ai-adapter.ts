import type { AiRunOutput, ExperimentInputSnapshot, ExperimentMode } from '@bigsale/contracts';

/** Everything an adapter may see for one run. The ground truth is not part of it. */
export interface ExperimentRunInput {
  runId: string;
  expItemId: string;
  mode: ExperimentMode;
  promptVersion: string;
  snapshot: ExperimentInputSnapshot;
  /** Current admin "AI atmintis"; empty when the field has never been set. */
  aiMemory?: string;
}

/** Token usage and money for one call. Money is integer micro-USD (1 USD = 1e6). */
export interface AiRunUsage {
  inputTokens: number;
  cachedInputTokens: number;
  outputTokens: number;
  reasoningTokens: number;
  searchCalls: number;
  costMicroUsd: number;
}

export const ZERO_USAGE: AiRunUsage = {
  inputTokens: 0,
  cachedInputTokens: 0,
  outputTokens: 0,
  reasoningTokens: 0,
  searchCalls: 0,
  costMicroUsd: 0,
};

export interface AiRunResult {
  output: AiRunOutput;
  usage: AiRunUsage;
}

/**
 * The provider answered but the answer cannot be used. `usage` is carried
 * whenever the call was billed, so the cost is recorded even for a failed run.
 */
export class AiProviderError extends Error {
  constructor(
    message: string,
    readonly usage: AiRunUsage | null = null,
  ) {
    super(message);
    this.name = 'AiProviderError';
  }
}

/**
 * The single seam between the intake pipeline and a model provider. BS-005
 * adds the OpenAI adapter behind the same interface plus a budget guard: the
 * processor reserves `estimateCostMicroUsd()` in the database before `run()`
 * is allowed to touch the network.
 */
export interface AiAdapter {
  readonly provider: 'mock' | 'openai';
  readonly modelId: string;
  readonly promptVersion: string;
  /** Request settings actually used; written to `exp_runs.parameters`. */
  readonly requestParameters: Record<string, unknown>;
  /** Worst-case cost of `run()` for this input, computed before any call. */
  estimateCostMicroUsd(input: ExperimentRunInput): Promise<number>;
  run(input: ExperimentRunInput): Promise<AiRunResult>;
}

export const AI_ADAPTER = Symbol('AI_ADAPTER');
