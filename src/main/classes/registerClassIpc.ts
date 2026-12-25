import { isDate } from '../../shared/isDate.ts';
import type { Stores } from '../db/Stores.ts';
import { handle } from '../handle.ts';
import { cleanDetails } from './cleanDetails.ts';
import { editClass } from './editClass.ts';
import { removeClass } from './removeClass.ts';

/** Adding, editing and removing classes. */
export function registerClassIpc(stores: Stores): void {
  const checkWeek = (from: string) => {
    if (!isDate(from)) throw new Error('Pick the starting week.');
  };

  handle('addClass', (_event, details) => {
    stores.transaction(() => stores.classes.add(cleanDetails(details)));
  });

  handle('editClass', (_event, lesson, details, from) => {
    checkWeek(from);
    editClass(stores, lesson, details, from);
  });

  handle('removeClass', (_event, classId, from) => {
    checkWeek(from);
    removeClass(stores, classId, from);
  });
}
