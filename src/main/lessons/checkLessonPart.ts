import type { LessonPart, LessonRef } from '../../shared/lesson.ts';
import type { Stores } from '../db/Stores.ts';
import { checkLesson } from './checkLesson.ts';
import { checkPart } from './checkPart.ts';

/** Throws unless something can be saved to that part of that lesson. */
export function checkLessonPart(stores: Stores, lesson: LessonRef, part: LessonPart): void {
  checkLesson(stores, lesson);
  checkPart(stores.lessons, lesson, part);
}
