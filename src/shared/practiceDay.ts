import { isPracticeDay } from './isPracticeDay.ts';
import type { Practice, PracticeDay } from './practice.ts';

/** How a practice went on one day. Zero minutes count as not done. */
export function practiceDay(practice: Practice, date: string, amount: number | null, today: string): PracticeDay {
  let state: PracticeDay['state'] = 'missed';
  if (!isPracticeDay(practice, date)) state = 'off';
  else if (amount) state = 'done';
  else if (date > today) state = 'upcoming';
  else if (date === today) state = 'today';
  return { date, amount, state };
}
