import { isDate } from '../../shared/isDate.ts';
import type { Lesson, RevisedDay } from '../../shared/lesson.ts';
import { today } from '../today.ts';

/** Starting a draft and rating a revision follow the same rules. */
export function checkRevisionDay(lesson: Lesson, day: RevisedDay): void {
  if (!isDate(day) || day <= lesson.date) throw new Error('Pick a day after the class.');
  if (day > today()) throw new Error('That day hasn’t happened yet.');
  if (lesson.revisionFinished) throw new Error('Resume revising this lesson first.');
  if (!lesson.revision) throw new Error('This lesson isn’t available for revision.');
}
