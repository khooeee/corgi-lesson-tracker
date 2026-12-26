import { addDays } from './addDays.ts';
import type { Lesson } from './lesson.ts';

/** Whether any day after the class, up to today, isn't a revised day yet. */
export function hasDayToAdd({ date, revisions }: Pick<Lesson, 'date' | 'revisions'>, today: string): boolean {
  const revised = new Set<string>(revisions.map(({ day }) => day));
  for (let day = addDays(date, 1); day <= today; day = addDays(day, 1)) {
    if (!revised.has(day)) return true;
  }
  return false;
}
