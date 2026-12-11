import type {
  CriticalFactualError,
  CriticalSafetyError,
  EvaluationVerdict,
  ExperimentItemStatus,
  ExperimentMode,
  ExperimentRunStatus,
} from '@bigsale/contracts';

export const LAB_STATUS_LABELS: Record<ExperimentItemStatus, string> = {
  draft: 'Nepaleista',
  running: 'Vykdoma',
  completed: 'Paruošta',
  needs_attention: 'Reikia dėmesio',
};

export const LAB_STATUS_CLASSES: Record<ExperimentItemStatus, string> = {
  draft: 'bg-ink/10 text-ink ring-ink/30',
  running: 'bg-pop-yellow/40 text-ink ring-pop-yellow',
  completed: 'bg-pop-blue/15 text-ink ring-pop-blue/50',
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

/** Known worker failure prefixes, translated for the person reading the card. */
const RUN_ERROR_LABELS: { prefix: string; label: string }[] = [
  { prefix: 'AI_DISABLED', label: 'AI išjungtas (AI_ENABLED=false) – kvietimas nebuvo siųstas.' },
  { prefix: 'AI_NOT_CONFIGURED', label: 'Nėra OpenAI API rakto – kvietimas nebuvo siųstas.' },
  {
    prefix: 'BUDGET_EXCEEDED',
    label: 'Bendras AI biudžetas išnaudotas – paleidimas sustabdytas prieš kvietimą.',
  },
  {
    prefix: 'ITEM_BUDGET_EXCEEDED',
    label: 'Šios prekės biudžeto riba viršyta – paleidimas sustabdytas prieš kvietimą.',
  },
  { prefix: 'OPENAI_TIMEOUT', label: 'OpenAI neatsakė laiku. Bandykite dar kartą.' },
  { prefix: 'OPENAI_HTTP_', label: 'OpenAI grąžino klaidą.' },
  { prefix: 'OPENAI_NO_OUTPUT_TEXT', label: 'OpenAI atsakyme nebuvo rezultato.' },
  { prefix: 'OPENAI_INVALID', label: 'OpenAI atsakymas neatitiko schemos.' },
  { prefix: 'PHOTOS_NOT_FOUND', label: 'Nerasta prekės nuotraukų.' },
  { prefix: 'INVALID_RUN_INPUT', label: 'Neteisingi paleidimo duomenys.' },
  { prefix: 'ENQUEUE_FAILED', label: 'Nepavyko pateikti į eilę.' },
];

export function runErrorLabel(error: string): string {
  const match = RUN_ERROR_LABELS.find((item) => error.startsWith(item.prefix));
  return match ? `${match.label} (${error})` : error;
}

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
