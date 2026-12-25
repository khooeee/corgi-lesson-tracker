import { mondayOf } from '../../shared/mondayOf.ts';
import type { UnfinishedWeek } from '../../shared/week.ts';
import type { Stores } from '../db/Stores.ts';
import { readLessonsSoFar } from './readLessonsSoFar.ts';

/**
 * Every week before the current one that still has classes to finish, earliest first.
 * When the week on screen, starting on `monday`, is a later one, the current week counts too, with its classes so far.
 */
export function readUnfinishedWeeks(stores: Stores, monday: string, today: string): UnfinishedWeek[] {
  const thisWeek = mondayOf(today);
  const before = monday > thisWeek ? monday : thisWeek;
  const unfinished = readLessonsSoFar(stores, today).filter(
    ({ date, progress }) => date < before && (progress.state === 'open' || progress.state === 'late'),
  );
  const weeks = Map.groupBy(unfinished, ({ date }) => mondayOf(date));
  return [...weeks].map(([start, lessons]) => ({ monday: start, unfinished: lessons.length }));
}
