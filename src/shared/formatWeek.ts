import { addDays } from './addDays.ts';
import { utcDate } from './utcDate.ts';

const format = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

/** The week starting on `monday`, such as "Jan 7 – 13". */
export function formatWeek(monday: string): string {
  return format.formatRange(utcDate(monday), utcDate(addDays(monday, 6)));
}
