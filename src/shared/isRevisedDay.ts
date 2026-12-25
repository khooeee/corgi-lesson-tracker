import { isDate } from './isDate.ts';
import type { LessonPart, RevisedDay } from './lesson.ts';

/** Whether a part of a lesson is one of the days it was revised. */
export function isRevisedDay(part: LessonPart): part is RevisedDay {
  return isDate(part);
}
