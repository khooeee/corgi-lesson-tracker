import type { ClassDetails, ClassSchedule } from './weeklyClass.ts';

const fields = ['weekday', 'journal', 'revisions', 'upload'] as const satisfies (keyof ClassSchedule)[];

/** What an edit changes from a chosen week on, or null when it only changes what is the same in every week. */
export function scheduleChanges(was: ClassDetails, edited: ClassDetails): Partial<ClassSchedule> | null {
  const changed = fields.filter((field) => edited[field] !== was[field]);
  return changed.length ? Object.fromEntries(changed.map((field) => [field, edited[field]])) : null;
}
