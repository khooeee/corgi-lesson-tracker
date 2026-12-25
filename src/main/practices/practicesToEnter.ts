import { isPracticeDay } from '../../shared/isPracticeDay.ts';
import type { Stores } from '../db/Stores.ts';

/** The names of today's practices with nothing entered yet. */
export function practicesToEnter({ practices }: Stores, today: string): string[] {
  return practices
    .all()
    .filter((practice) => isPracticeDay(practice, today) && practices.amountOn(practice.id, today) === null)
    .map(({ name }) => name);
}
