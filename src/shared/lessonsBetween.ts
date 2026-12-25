import { addDays } from './addDays.ts';
import type { WeeklyClass } from './weeklyClass.ts';
import { weekdayOf } from './weekdayOf.ts';

/** Every class held from one day through another, in timetable order. */
export function lessonsBetween(
  classes: WeeklyClass[],
  from: string,
  to: string,
): { weeklyClass: WeeklyClass; date: string }[] {
  const lessons = [];
  for (let date = from; date <= to; date = addDays(date, 1)) {
    const weekday = weekdayOf(date);
    for (const weeklyClass of classes) {
      const { from: first, to: last } = weeklyClass;
      if (weeklyClass.weekday === weekday && first <= date && (last === null || date <= last)) {
        lessons.push({ weeklyClass, date });
      }
    }
  }
  return lessons;
}
