import { addDays } from './addDays.ts';

const format = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

/** The week starting on `monday`, such as "Jan 7 – 13". */
export function formatWeek(monday: string): string {
  const [first, last] = [monday, addDays(monday, 6)].map((date) => new Date(`${date}T00:00:00Z`));
  return format.formatRange(first, last);
}
