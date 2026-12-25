import { isDate } from './isDate.ts';
import type { PracticeDetails } from './practice.ts';

/** Why a practice can't be saved as filled in, or null when it can. */
export function practiceProblem({ name, tracks, startsOn }: PracticeDetails): string | null {
  if (name.trim() === '') return 'Enter a name.';
  if (tracks !== 'minutes' && tracks !== 'tick') return 'Pick minutes or a tick.';
  if (!isDate(startsOn)) return 'Pick the first day.';
  return null;
}
