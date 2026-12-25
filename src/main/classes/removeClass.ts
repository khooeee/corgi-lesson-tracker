import { mondayOf } from '../../shared/mondayOf.ts';
import type { Stores } from '../db/Stores.ts';
import { changeClass } from './changeClass.ts';

/** Takes a class off the timetable from the week of `from` on. Earlier weeks keep it. */
export function removeClass(stores: Stores, classId: string, from: string): void {
  changeClass(
    stores,
    classId,
    () => stores.classes.remove(classId, mondayOf(from)),
    'Open a week after it and remove the class there.',
  );
}
