import type { LessonRef } from './lesson.ts';
import { lessonsBetween } from './lessonsBetween.ts';
import type { WeeklyClass } from './weeklyClass.ts';

/** Whether the timetable has that class on that day. */
export function isLesson(classes: WeeklyClass[], { classId, date }: LessonRef): boolean {
  return lessonsBetween(classes, date, date).some(({ weeklyClass }) => weeklyClass.id === classId);
}
