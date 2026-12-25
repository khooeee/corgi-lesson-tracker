import { formatDay } from './formatDay.ts';
import { isRevisedDay } from './isRevisedDay.ts';
import type { LessonPart } from './lesson.ts';

const labels = { content: 'Lesson content', journal: 'Journal' };

/** What a part of a lesson is called in the app. */
export function partLabel(part: LessonPart): string {
  return isRevisedDay(part) ? `Revised ${formatDay(part)}` : labels[part];
}
