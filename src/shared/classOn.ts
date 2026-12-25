import type { LessonRef } from './lesson.ts';
import { lessonsBetween } from './lessonsBetween.ts';
import type { WeeklyClass } from './weeklyClass.ts';

/** A class as the timetable has it on that day, or undefined when it isn't held then. */
export function classOn(classes: WeeklyClass[], { classId, date }: LessonRef): WeeklyClass | undefined {
  return lessonsBetween(classes, date, date).find(({ weeklyClass }) => weeklyClass.id === classId)?.weeklyClass;
}
