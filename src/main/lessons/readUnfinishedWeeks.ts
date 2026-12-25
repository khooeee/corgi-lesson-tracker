import { mondayOf } from '../../shared/mondayOf.ts';
import type { UnfinishedWeek } from '../../shared/week.ts';
import type { Stores } from '../db/Stores.ts';
import { readLessonsSoFar } from './readLessonsSoFar.ts';

/** Every week before the current one that still has classes to finish, earliest first. */
export function readUnfinishedWeeks(stores: Stores, today: string): UnfinishedWeek[] {
  const thisWeek = mondayOf(today);
  const unfinished = readLessonsSoFar(stores, today).filter(
    ({ date, progress }) => date < thisWeek && (progress.state === 'open' || progress.state === 'late'),
  );
  const weeks = Map.groupBy(unfinished, ({ date }) => mondayOf(date));
  return [...weeks].map(([monday, lessons]) => ({ monday, unfinished: lessons.length }));
}
