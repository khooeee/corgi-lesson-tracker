import { isDate } from './isDate.ts';
import type { ClassDetails } from './weeklyClass.ts';

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Why a class can't be saved as filled in, or null when it can. Classes may overlap. */
export function classProblem({ name, weekday, startsAt, endsAt, startsOn, upload }: ClassDetails): string | null {
  if (name.trim() === '') return 'Enter a name.';
  if (!Number.isInteger(weekday) || weekday < 1 || weekday > 7) return 'Pick a day.';
  if ([startsAt, endsAt].some((time) => time !== null && !TIME.test(time))) return 'Enter times such as 3:30 PM.';
  if (endsAt && !startsAt) return 'Enter a start time too.';
  if (startsAt && endsAt && endsAt <= startsAt) return 'The end time must be after the start.';
  if (!isDate(startsOn)) return 'Pick the first day.';
  // Later than this and it would be due before it is out.
  if (upload && !(Number.isInteger(upload.readyAfterDays) && upload.readyAfterDays >= 0 && upload.readyAfterDays <= 6)) {
    return 'Pick when the upload is ready.';
  }
  return null;
}
