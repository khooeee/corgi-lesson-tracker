import { isDate } from './isDate.ts';
import type { RevisedDay } from './lesson.ts';

/** Whether a part of a lesson is one of the days it was revised. */
export function isRevisedDay(part: string): part is RevisedDay {
  return isDate(part);
}
