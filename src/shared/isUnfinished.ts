import type { Lesson } from './lesson.ts';

/** Whether a lesson was held and still needs something, late or not. */
export function isUnfinished({ progress: { state } }: Pick<Lesson, 'progress'>): boolean {
  return state === 'open' || state === 'late';
}
