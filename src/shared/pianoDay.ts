import { pianoStart } from './pianoStart.ts';
import type { PianoDay } from './week.ts';

/** Piano is expected every day, so holidays make no difference here. */
export function pianoDay(date: string, minutes: number | null, today: string): PianoDay {
  let state: PianoDay['state'] = 'missed';
  if (minutes) state = 'practiced';
  else if (date > today) state = 'upcoming';
  else if (date === today) state = 'today';
  else if (date < pianoStart) state = 'before';
  return { date, minutes, state };
}
