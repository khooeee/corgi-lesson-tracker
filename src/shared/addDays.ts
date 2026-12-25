import { utcDate } from './utcDate.ts';

/** The day `count` days after `date`. Days are `YYYY-MM-DD` strings everywhere, so they sort and compare as text. */
export function addDays(date: string, count: number): string {
  const day = utcDate(date);
  day.setUTCDate(day.getUTCDate() + count);
  return day.toISOString().slice(0, 10);
}
