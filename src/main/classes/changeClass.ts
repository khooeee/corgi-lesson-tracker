import { formatDay } from '../../shared/formatDay.ts';
import { isLesson } from '../../shared/isLesson.ts';
import type { Stores } from '../db/Stores.ts';

/** Changes a class, unless a lesson with saved work would no longer show. */
export function changeClass(stores: Stores, classId: string, change: () => void): void {
  const daysShown = () => {
    const classes = stores.classes.all();
    return stores.lessons.daysWithWork(classId).filter((date) => isLesson(classes, { classId, date }));
  };
  stores.transaction(() => {
    const before = daysShown();
    change();
    const after = daysShown();
    const hidden = before.findLast((date) => !after.includes(date));
    if (hidden) {
      throw new Error(
        `This would hide his work for the ${formatDay(hidden)} class. Pick a week after it, or a first day no later than it.`,
      );
    }
  });
}
