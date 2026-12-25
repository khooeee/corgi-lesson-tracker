import { count } from './count.ts';
import { formatMinutes } from './formatMinutes.ts';
import type { PracticeWeek } from './practice.ts';

/** How much was practiced in a week, such as "1h 15m" or "3 days". */
export function practiceTotal({ practice, days }: PracticeWeek): string {
  const total = days.reduce((sum, { amount }) => sum + (amount ?? 0), 0);
  return practice.tracks === 'minutes' ? formatMinutes(total) : count(total, 'day', 'days');
}
