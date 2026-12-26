import { addDays } from './addDays.ts';
import type { Revision } from './lesson.ts';
import { utcDate } from './utcDate.ts';

/** Use the gap the learner actually managed, even when they revised early or late. */
export function revisionPlan(date: string, revisions: Revision[]) {
  const last = revisions.at(-1);
  if (!last) return { next: addDays(date, 1), suggestFinish: false };
  if (!last.rating || last.rating === 'Hard') return { next: addDays(last.day, 1), suggestFinish: false };

  const previous = revisions.at(-2);
  const gap = (utcDate(last.day).getTime() - utcDate(previous?.day ?? date).getTime()) / 86_400_000;
  const interval = Math.min(60, gap * (last.rating === 'Easy' ? 4 : 2));
  const previousSuccess = previous?.rating === 'Good' || previous?.rating === 'Easy';
  return { next: addDays(last.day, interval), suggestFinish: previousSuccess && gap >= 14 };
}
