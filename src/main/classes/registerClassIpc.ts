import { ipcMain } from 'electron';
import { isDate } from '../../shared/isDate.ts';
import type { LessonRef } from '../../shared/lesson.ts';
import type { ClassDetails } from '../../shared/weeklyClass.ts';
import type { Stores } from '../db/Stores.ts';
import { cleanDetails } from './cleanDetails.ts';
import { editClass } from './editClass.ts';
import { removeClass } from './removeClass.ts';

/** Adding, editing and removing classes. */
export function registerClassIpc(stores: Stores): void {
  const checkWeek = (from: string) => {
    if (!isDate(from)) throw new Error('Pick the starting week.');
  };

  ipcMain.handle('class:add', (_event, details: ClassDetails) => {
    stores.transaction(() => stores.classes.add(cleanDetails(details)));
  });

  ipcMain.handle('class:edit', (_event, lesson: LessonRef, details: ClassDetails, from: string) => {
    checkWeek(from);
    editClass(stores, lesson, details, from);
  });

  ipcMain.handle('class:remove', (_event, classId: string, from: string) => {
    checkWeek(from);
    removeClass(stores, classId, from);
  });
}
