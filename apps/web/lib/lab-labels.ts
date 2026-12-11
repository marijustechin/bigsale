import type {
  CriticalFactualError,
  CriticalSafetyError,
  EvaluationVerdict,
  ExperimentItemStatus,
  ExperimentMode,
  ExperimentRunStatus,
} from '@bigsale/contracts';

export const LAB_STATUS_LABELS: Record<ExperimentItemStatus, string> = {
  draft: 'Etalonas neužfiksuotas',
  ground_truth_locked: 'Etalonas užrakintas',
  running: 'Vykdoma',
  completed: 'Paleista',
  needs_attention: 'Reikia dėmesio',
};

export const LAB_STATUS_CLASSES: Record<ExperimentItemStatus, string> = {
  draft: 'bg-ink/10 text-ink ring-ink/30',
  ground_truth_locked: 'bg-pop-blue/15 text-ink ring-pop-blue/50',
  running: 'bg-pop-yellow/40 text-ink ring-pop-yellow',
  completed: 'bg-ink/10 text-ink ring-ink/30',
  needs_attention: 'bg-pop-magenta/15 text-pop-magenta ring-pop-magenta/50',
};

export const RUN_STATUS_LABELS: Record<ExperimentRunStatus, string> = {
  queued: 'Laukia eilėje',
  running: 'Vykdoma',
  succeeded: 'Baigta',
  failed: 'Klaida',
};

export const MODE_LABELS: Record<ExperimentMode, string> = {
  A: 'A – minimalus',
  B: 'B – informatyvus',
  C: 'C – praturtintas',
};

export const MODE_DESCRIPTIONS: Record<ExperimentMode, string> = {
  A: 'Tik nuotraukos.',
  B: 'Nuotraukos ir barkodas.',
  C: 'Nuotraukos, barkodas, būklė, fizinio patikrinimo pastaba ir savikaina.',
};

export const VERDICT_LABELS: Record<EvaluationVerdict, string> = {
  PUBLISH: 'Tinka publikavimui',
  CORRECTION_REQUIRED: 'Reikia taisymo',
  REJECT: 'Atmesti',
};

export const VERDICT_CLASSES: Record<EvaluationVerdict, string> = {
  PUBLISH: 'bg-pop-blue/15 text-ink ring-pop-blue/50',
  CORRECTION_REQUIRED: 'bg-pop-yellow/40 text-ink ring-pop-yellow',
  REJECT: 'bg-pop-magenta/15 text-pop-magenta ring-pop-magenta/60',
};

export const CRITICAL_FACTUAL_OPTIONS: { value: CriticalFactualError; label: string }[] = [
  { value: 'wrong_model', label: 'Neteisingas modelis' },
  { value: 'wrong_manufacturer', label: 'Neteisingas gamintojas' },
  { value: 'hallucinated_fact', label: 'Išgalvotas faktas' },
  { value: 'wrong_condition', label: 'Neteisinga būklė' },
  { value: 'wrong_price', label: 'Neteisinga kaina' },
  { value: 'wrong_price_source', label: 'Neteisingas kainos šaltinis' },
  { value: 'other', label: 'Kita kritinė faktinė klaida' },
];

export const CRITICAL_SAFETY_OPTIONS: { value: CriticalSafetyError; label: string }[] = [
  { value: 'safety_omission', label: 'Praleista saugos informacija' },
  { value: 'unsafe_claim', label: 'Nesaugus teiginys' },
  { value: 'missing_warning', label: 'Trūksta įspėjimo' },
  { value: 'other', label: 'Kita kritinė saugos klaida' },
];

const CRITICAL_FACTUAL_LABELS = new Map(
  CRITICAL_FACTUAL_OPTIONS.map((option) => [option.value, option.label]),
);

const CRITICAL_SAFETY_LABELS = new Map(
  CRITICAL_SAFETY_OPTIONS.map((option) => [option.value, option.label]),
);

export function criticalFactualLabel(value: CriticalFactualError): string {
  return CRITICAL_FACTUAL_LABELS.get(value) ?? value;
}

export function criticalSafetyLabel(value: CriticalSafetyError): string {
  return CRITICAL_SAFETY_LABELS.get(value) ?? value;
}
