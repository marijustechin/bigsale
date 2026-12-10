import type { IntakeItemStatus, ItemCondition } from '@bigsale/contracts';

export const CONDITION_OPTIONS: { value: ItemCondition; label: string }[] = [
  { value: 'new', label: 'Nauja' },
  { value: 'like_new', label: 'Kaip nauja' },
  { value: 'very_good', label: 'Labai gera' },
  { value: 'good', label: 'Gera' },
  { value: 'acceptable', label: 'Patenkinama' },
  { value: 'with_defects', label: 'Su trūkumais' },
  { value: 'for_parts', label: 'Dalys / neveikia' },
];

const CONDITION_LABELS = new Map(
  CONDITION_OPTIONS.map((option) => [option.value, option.label]),
);

export function conditionLabel(condition: ItemCondition | null): string {
  if (!condition) {
    return 'Nenurodyta';
  }
  return CONDITION_LABELS.get(condition) ?? condition;
}

export const STATUS_LABELS: Record<IntakeItemStatus, string> = {
  processing: 'Apdorojama',
  ready: 'Paruošta',
  needs_attention: 'Reikia dėmesio',
};

export const STATUS_CLASSES: Record<IntakeItemStatus, string> = {
  processing: 'bg-pop-yellow/40 text-ink ring-pop-yellow',
  ready: 'bg-pop-blue/15 text-ink ring-pop-blue/50',
  needs_attention: 'bg-pop-magenta/15 text-pop-magenta ring-pop-magenta/50',
};

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat('lt-LT', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: 'Europe/Vilnius',
  }).format(new Date(iso));
}
