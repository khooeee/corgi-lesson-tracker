import { isDate } from '../../shared/isDate.ts';
import { isLesson } from '../../shared/isLesson.ts';
import type { LessonRef } from '../../shared/lesson.ts';
import type { WeeklyClass } from '../../shared/weeklyClass.ts';

/** Throws unless the class exists and is held that day. Both parts become folder names, so check before saving. */
export function checkLesson(classes: WeeklyClass[], lesson: LessonRef): void {
  if (!isDate(lesson.date) || !isLesson(classes, lesson)) throw new Error('There is no such class on that day.');
}
