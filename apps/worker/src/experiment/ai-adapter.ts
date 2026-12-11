import type { AiRunOutput, ExperimentInputSnapshot, ExperimentMode } from '@bigsale/contracts';

/** Everything an adapter may see for one run. The ground truth is not part of it. */
export interface ExperimentRunInput {
  runId: string;
  expItemId: string;
  mode: ExperimentMode;
  promptVersion: string;
  snapshot: ExperimentInputSnapshot;
}

/**
 * The single seam between the laboratory and a model provider. BS-004 ships
 * only `MockAiAdapter`; BS-005 adds the OpenAI adapter behind the same
 * interface plus a budget guard.
 */
export interface AiAdapter {
  readonly provider: 'mock';
  run(input: ExperimentRunInput): Promise<AiRunOutput>;
}

export const AI_ADAPTER = Symbol('AI_ADAPTER');
