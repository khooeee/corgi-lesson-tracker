import { addDays } from '../../shared/addDays.ts';
import type { PracticeWeek } from '../../shared/practice.ts';
import { practiceDay } from '../../shared/practiceDay.ts';
import type { Stores } from '../db/Stores.ts';

/** Every practice with at least one day in the week starting on `monday`. */
export function readPracticeWeek({ practices }: Stores, monday: string, today: string): PracticeWeek[] {
  const dates = Array.from({ length: 7 }, (_, index) => addDays(monday, index));
  return practices
    .all()
    .map((practice) => ({
      practice,
      days: dates.map((date) => practiceDay(practice, date, practices.amountOn(practice.id, date), today)),
    }))
    .filter(({ days }) => days.some(({ state }) => state !== 'off'));
}
