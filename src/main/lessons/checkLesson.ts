import { classOn } from '../../shared/classOn.ts';
import { isDate } from '../../shared/isDate.ts';
import type { LessonRef } from '../../shared/lesson.ts';
import type { WeeklyClass } from '../../shared/weeklyClass.ts';
import type { Stores } from '../db/Stores.ts';

/**
 * Throws unless the class exists and is held that day. Otherwise returns it as it is that day.
 * Its id and the day become folder names, so check before saving.
 */
export function checkLesson(stores: Stores, lesson: LessonRef): WeeklyClass {
  const weeklyClass = isDate(lesson.date) && classOn(stores.classes.all(), lesson);
  if (!weeklyClass) throw new Error('There is no such class on that day.');
  return weeklyClass;
}
