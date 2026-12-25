import type { WeeklyClass } from './weeklyClass.ts';

/** The first day any class can be held, or null with an empty timetable. */
export function firstClassDay(classes: WeeklyClass[]): string | null {
  return classes.map(({ startsOn }) => startsOn).sort()[0] ?? null;
}
