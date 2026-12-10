import type { IntakeItemStatus } from '@bigsale/contracts';
import { STATUS_CLASSES, STATUS_LABELS } from '../lib/labels';

export function StatusBadge({ status }: { status: IntakeItemStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ${STATUS_CLASSES[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
