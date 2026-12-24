import { STATUS } from '../data/mockComputers.js';

// Цветовые соответствие статусов ТЗ:
// В работе — green, Требует ремонта — red, На обслуживании — amber, Списано — gray.
const STATUS_STYLES = {
  [STATUS.IN_WORK]: 'bg-green-50 text-success border-green-200',
  [STATUS.NEEDS_REPAIR]: 'bg-red-50 text-danger border-red-200',
  [STATUS.UNDER_SERVICE]: 'bg-amber-50 text-warning border-amber-200',
  [STATUS.WRITTEN_OFF]: 'bg-slate-100 text-muted border-line',
};

const DEFAULT_STYLE = 'bg-slate-100 text-muted border-line';

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-medium ${
        STATUS_STYLES[status] || DEFAULT_STYLE
      }`}
    >
      {status}
    </span>
  );
}
