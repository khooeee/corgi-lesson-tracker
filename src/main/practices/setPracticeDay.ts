import { isDate } from '../../shared/isDate.ts';
import { isPracticeDay } from '../../shared/isPracticeDay.ts';
import type { Stores } from '../db/Stores.ts';

/** Saves the minutes of a day, or 1 for a tick. Null clears the day. */
export function setPracticeDay({ practices }: Stores, id: number, date: string, amount: number | null, today: string): void {
  const practice = practices.get(id);
  if (!isDate(date) || date > today) throw new Error('That day hasn’t happened yet.');
  if (!isPracticeDay(practice, date)) throw new Error(`${practice.name} isn’t practiced on that day.`);
  if (amount !== null) {
    if (practice.tracks === 'tick' && amount !== 1) throw new Error('This practice only takes a tick.');
    if (!Number.isInteger(amount) || amount < 0 || amount > 1440) {
      throw new Error('Enter whole minutes, up to 1440 for a day.');
    }
  }
  practices.setAmount(id, date, amount);
}
