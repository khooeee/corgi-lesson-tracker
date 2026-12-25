import { reminderText } from '../../shared/reminderText.ts';
import type { Stores } from '../db/Stores.ts';
import { readLessonsSoFar } from '../lessons/readLessonsSoFar.ts';
import { practicesToEnter } from '../practices/practicesToEnter.ts';

/** What a reminder would say today, or null when nothing is waiting. */
export function whatIsWaiting(stores: Stores, today: string): string | null {
  return reminderText(readLessonsSoFar(stores, today), practicesToEnter(stores, today));
}
