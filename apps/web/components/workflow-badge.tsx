import type { ItemWorkflowState } from '@bigsale/contracts';

const LABELS: Record<ItemWorkflowState, string> = {
  processing: 'Apdorojama',
  published: 'Paskelbta',
  unpublished: 'Nepaskelbta',
};

const CLASSES: Record<ItemWorkflowState, string> = {
  processing: 'bg-pop-yellow/40 text-ink ring-pop-yellow',
  published: 'bg-pop-blue/15 text-ink ring-pop-blue/50',
  unpublished: 'bg-white text-pop-magenta ring-pop-magenta/50',
};

export function WorkflowBadge({ state }: { state: ItemWorkflowState }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ${CLASSES[state]}`}
    >
      {LABELS[state]}
    </span>
  );
}
