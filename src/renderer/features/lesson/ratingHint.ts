import { formatDay } from '../../../shared/formatDay.ts';
import type { Lesson, Rating, RevisedDay } from '../../../shared/lesson.ts';
import { revisionPlan } from '../../../shared/revisionPlan.ts';

export function ratingHint({ date, revisions }: Lesson, day: RevisedDay, rating: Rating): string {
  const history = [...revisions, { day, rating }].sort((a, b) => a.day.localeCompare(b.day));
  const next = formatDay(revisionPlan(date, history).next);
  const last = revisions.at(-1);
  if (last && day < last.day) {
    return `You revised again on ${formatDay(last.day)}, so all three ratings give the same next date: ${next}.`;
  }

  const since = last ? 'your last revision' : 'the lesson';
  const effect = {
    Hard: 'Resets the interval to 1 day.',
    Good: `Doubles the time since ${since}, up to 60 days.`,
    Easy: `Multiplies the time since ${since} by 4, up to 60 days.`,
  };
  return `${effect[rating]} Next revision: ${next}.`;
}
