import type { LessonRef } from './lesson.ts';

export function lessonKey({ classId, date }: LessonRef): string {
  return `${classId}|${date}`;
}
