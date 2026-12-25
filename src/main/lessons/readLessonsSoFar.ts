import { firstClassDay } from '../../shared/firstClassDay.ts';
import type { Lesson } from '../../shared/lesson.ts';
import type { Stores } from '../db/Stores.ts';
import { readLessons } from './readLessons.ts';

/** Every lesson from the first one through today. */
export function readLessonsSoFar(stores: Stores, today: string): Lesson[] {
  const start = firstClassDay(stores.classes.all());
  return start ? readLessons(stores, start, today, today) : [];
}
