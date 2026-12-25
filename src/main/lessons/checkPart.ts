import { isRevisedDay } from '../../shared/isRevisedDay.ts';
import type { LessonPart, LessonRef } from '../../shared/lesson.ts';
import type { LessonStore } from '../db/LessonStore.ts';

/** Throws when a part is a day he didn't revise. Anything saved there would never show. */
export function checkPart(store: LessonStore, lesson: LessonRef, part: LessonPart): void {
  if (isRevisedDay(part) && !store.isRevised(lesson, part)) throw new Error('That day isn’t marked as revised.');
}
