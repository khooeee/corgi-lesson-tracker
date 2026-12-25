import { formatDay } from '../../shared/formatDay.ts';
import type { PracticeDetails } from '../../shared/practice.ts';
import type { Stores } from '../db/Stores.ts';
import { cleanPractice } from './cleanPractice.ts';

/** Changes a practice's name and first day, unless that would hide something entered. */
export function editPractice(
  { practices }: Stores,
  id: number,
  { name, startsOn }: Pick<PracticeDetails, 'name' | 'startsOn'>,
): void {
  const was = practices.get(id);
  const details = cleanPractice({ ...was, name, startsOn });
  const first = practices.firstEntry(id);
  if (first && startsOn > first) {
    throw new Error(`Something is entered for ${formatDay(first)}. Pick a first day no later than that.`);
  }
  if (was.endsOn && startsOn > was.endsOn) throw new Error('The first day is after this practice was removed.');
  practices.edit(id, details);
}
