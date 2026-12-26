import { isDate } from '../../shared/isDate.ts';
import type { Lesson, LessonRef } from '../../shared/lesson.ts';
import type { Stores } from '../db/Stores.ts';
import { today } from '../today.ts';
import { readLessons } from './readLessons.ts';

/** Look up the current timetable and saved work before changing a lesson. */
export function readLesson(stores: Stores, { classId, date }: LessonRef): Lesson {
  const lesson = isDate(date) && readLessons(stores, date, date, today()).find((item) => item.classId === classId);
  if (!lesson) throw new Error('There is no such class on that day.');
  return lesson;
}
