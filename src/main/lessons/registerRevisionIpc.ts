import { ipcMain } from 'electron';
import { formatDay } from '../../shared/formatDay.ts';
import { hasContent } from '../../shared/hasContent.ts';
import { isDate } from '../../shared/isDate.ts';
import type { LessonRef, RevisedDay } from '../../shared/lesson.ts';
import { localDate } from '../../shared/localDate.ts';
import { confirmRemove } from '../confirmRemove.ts';
import type { Stores } from '../db/Stores.ts';
import { trashCopy } from '../files/trashCopy.ts';
import { checkLesson } from './checkLesson.ts';

/** Adding and removing the days a lesson was revised. */
export function registerRevisionIpc(root: string, stores: Stores): void {
  const store = stores.lessons;

  ipcMain.handle('revision:add', (_event, lesson: LessonRef, day: RevisedDay) => {
    checkLesson(stores.classes.all(), lesson);
    if (!isDate(day) || day <= lesson.date) throw new Error('Pick a day after the class.');
    if (day > localDate(new Date())) throw new Error('That day hasn’t happened yet.');
    store.addRevision(lesson, day);
  });

  ipcMain.handle('revision:remove', async (event, lesson: LessonRef, day: RevisedDay) => {
    if (hasContent(store.read(lesson.date, lesson.date)(lesson), day)) {
      const message = `Remove the revising on ${formatDay(day)}?`;
      const detail = 'Its notes and links are removed. The app’s copies of its files move to the Trash.';
      if (!(await confirmRemove(event.sender, message, detail))) return;
    }
    for (const file of store.filePaths(lesson, day)) await trashCopy(root, file);
    stores.transaction(() => store.removeRevision(lesson, day));
  });
}
