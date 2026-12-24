import { STATUS } from '../data/mockComputers.js';

// Цветовые токены статусов из ТЗ:
// В работе — green, Требует ремонта — red, На обслуживании — amber, Списано — gray.
const BADGE_STYLES = {
  [STATUS.IN_WORK]: 'bg-green-50 text-success ring-1 ring-inset ring-green-200',
  [STATUS.NEEDS_REPAIR]: 'bg-red-50 text-danger ring-1 ring-inset ring-red-200',
  [STATUS.UNDER_SERVICE]: 'bg-amber-50 text-warning ring-1 ring-inset ring-amber-200',
  [STATUS.WRITTEN_OFF]: 'bg-slate-100 text-muted ring-1 ring-inset ring-line',
};

const DOT_STYLES = {
  [STATUS.IN_WORK]: 'bg-success',
  [STATUS.NEEDS_REPAIR]: 'bg-danger',
  [STATUS.UNDER_SERVICE]: 'bg-warning',
  [STATUS.WRITTEN_OFF]: 'bg-slate-400',
};

export default function StatusBadge({ status }) {
  const style = BADGE_STYLES[status] || 'bg-slate-100 text-muted ring-1 ring-inset ring-line';
  const dot = DOT_STYLES[status] || 'bg-slate-400';
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${style}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} aria-hidden="true" />
      {status}
    </span>
  );
}
