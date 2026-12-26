import type { Lesson } from '../../../shared/lesson';

const labels = { open: 'To do', upcoming: 'Upcoming', late: 'Late', done: 'Done', skipped: 'Skipped' };

/** A manual mark changes just the badge, leaving weekly progress alone. */
export function StatusBadge({ lesson: { progress, skip, markedDone } }: { lesson: Lesson }) {
  const state = markedDone ? 'done' : progress.state;
  if (state === 'none') return null;
  const label = skip?.by === 'holiday' ? skip.name : labels[state];
  return <span className={`badge ${state}`}>{label}</span>;
}
