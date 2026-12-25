import { utcDate } from './utcDate.ts';

/** 1 for Monday to 7 for Sunday. */
export function weekdayOf(date: string): number {
  return utcDate(date).getUTCDay() || 7;
}
