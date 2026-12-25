import type { Lesson } from '../../../shared/lesson';

const labels = { open: 'To do', upcoming: 'Upcoming', late: 'Late', done: 'Done', skipped: 'Skipped' };

/** Where a lesson stands. Blank for a class that needs nothing. */
export function StatusBadge({ lesson: { progress, skip } }: { lesson: Lesson }) {
  if (progress.state === 'none') return null;
  const label = skip?.by === 'holiday' ? skip.name : labels[progress.state];
  return <span className={`badge ${progress.state}`}>{label}</span>;
}
