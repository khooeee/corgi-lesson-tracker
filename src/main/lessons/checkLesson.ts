import { isDate } from '../../shared/isDate.ts';
import type { LessonRef } from '../../shared/lesson.ts';
import type { WeeklyClass } from '../../shared/weeklyClass.ts';
import { weekdayOf } from '../../shared/weekdayOf.ts';

/** Throws unless the class exists and is held that day. Both parts become folder names, so check before saving. */
export function checkLesson(classes: WeeklyClass[], { classId, date }: LessonRef): void {
  const weeklyClass = classes.find((candidate) => candidate.id === classId);
  if (!weeklyClass || !isDate(date) || weekdayOf(date) !== weeklyClass.weekday) {
    throw new Error('There is no such class on that day.');
  }
}
