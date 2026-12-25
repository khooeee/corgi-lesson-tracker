import { utcDate } from './utcDate.ts';

const format = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });

/** Such as "Mon, Jan 4". */
export function formatDay(date: string): string {
  return format.format(utcDate(date));
}
