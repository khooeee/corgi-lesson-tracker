import { formatDay } from '../../shared/formatDay.ts';
import { hasContent } from '../../shared/hasContent.ts';
import { isDate } from '../../shared/isDate.ts';
import { confirmRemove } from '../confirmRemove.ts';
import type { Stores } from '../db/Stores.ts';
import { trashCopy } from '../files/trashCopy.ts';
import { handle } from '../handle.ts';
import { today } from '../today.ts';
import { checkLesson } from './checkLesson.ts';

/** Adding and removing the days a lesson was revised. */
export function registerRevisionIpc(root: string, stores: Stores): void {
  const store = stores.lessons;

  handle('addRevision', (_event, lesson, day) => {
    checkLesson(stores, lesson);
    if (!isDate(day) || day <= lesson.date) throw new Error('Pick a day after the class.');
    if (day > today()) throw new Error('That day hasn’t happened yet.');
    store.addRevision(lesson, day);
  });

  handle('removeRevision', async (event, lesson, day) => {
    if (hasContent(store.read(lesson.date, lesson.date)(lesson), day)) {
      const message = `Remove the revising on ${formatDay(day)}?`;
      const detail = 'Its notes and links are removed. The app’s copies of its files move to the Trash.';
      if (!(await confirmRemove(event.sender, message, detail))) return;
    }
    for (const file of store.filePaths(lesson, day)) await trashCopy(root, file);
    stores.transaction(() => store.removeRevision(lesson, day));
  });
}
