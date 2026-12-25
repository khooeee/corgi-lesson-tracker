import { addDays } from '../../shared/addDays.ts';
import type { Stores } from '../db/Stores.ts';

/** Stops a practice from today on. Earlier days keep it, and without any it is gone. */
export function removePractice(stores: Stores, id: number, today: string): void {
  const { startsOn, endsOn } = stores.practices.get(id);
  if (endsOn) throw new Error('This practice was already removed.');
  stores.transaction(() => {
    if (startsOn < today) stores.practices.end(id, addDays(today, -1));
    else stores.practices.delete(id);
  });
}
