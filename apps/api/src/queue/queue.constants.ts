export const MEDIA_QUEUE = 'media.process';
export const EXPERIMENT_QUEUE = 'experiment.run';

export interface MediaJobData {
  itemId: string;
  requestId: string;
}

export interface ExperimentJobData {
  runId: string;
  requestId: string;
}
