import { isDate } from './isDate.ts';
import { isTime } from './isTime.ts';
import { maxRevisions } from './maxRevisions.ts';
import type { ClassDetails } from './weeklyClass.ts';

/** Why a class can't be saved as filled in, or null when it can. Classes may overlap. */
export function classProblem({ name, weekday, startsAt, endsAt, startsOn, revisions }: ClassDetails): string | null {
  if (name.trim() === '') return 'Enter a name.';
  if (!Number.isInteger(weekday) || weekday < 1 || weekday > 7) return 'Pick a day.';
  if ([startsAt, endsAt].some((time) => time !== null && !isTime(time))) return 'Enter times such as 3:30 PM.';
  if (endsAt && !startsAt) return 'Enter a start time too.';
  if (startsAt && endsAt && endsAt <= startsAt) return 'The end time must be after the start.';
  if (!isDate(startsOn)) return 'Pick the first day.';
  if (!Number.isInteger(revisions) || revisions < 0 || revisions > maxRevisions) return `Pick up to ${maxRevisions} days of revising.`;
  return null;
}
