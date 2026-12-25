import { formatDay } from '../../../shared/formatDay';
import type { Week } from '../../../shared/week';

/** Why a week has no classes. */
export function EmptyWeek({ week: { classesStart, sunday } }: { week: Week }) {
  let reason = 'No classes this week.';
  if (!classesStart) reason = 'The timetable is empty. Use “Add class” in the ⋯ menu to start it.';
  else if (sunday < classesStart) reason = `Classes start ${formatDay(classesStart)}.`;
  return <p className="empty">{reason}</p>;
}
