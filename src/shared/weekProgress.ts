import type { Lesson } from './lesson.ts';

/** The walk and the garden count exactly the same classes, including those still to come. */
export function weekProgress(lessons: Lesson[]) {
  let done = 0;
  let total = 0;
  for (const { progress: { state } } of lessons) {
    if (state === 'none' || state === 'skipped') continue;
    total++;
    if (state === 'done') done++;
  }
  return { done, total, complete: total > 0 && done === total };
}
