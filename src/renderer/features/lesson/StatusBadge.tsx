import type { Lesson } from '../../../shared/lesson';

const labels = { open: 'To do', upcoming: 'Upcoming', late: 'Late', done: 'Done', skipped: 'Skipped' };

export function StatusBadge({ lesson: { progress, skip } }: { lesson: Lesson }) {
  const label = skip?.by === 'holiday' ? skip.name : labels[progress.state];
  return <span className={`badge ${progress.state}`}>{label}</span>;
}
