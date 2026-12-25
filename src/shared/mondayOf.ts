import { addDays } from './addDays.ts';
import { weekdayOf } from './weekdayOf.ts';

export function mondayOf(date: string): string {
  return addDays(date, 1 - weekdayOf(date));
}
