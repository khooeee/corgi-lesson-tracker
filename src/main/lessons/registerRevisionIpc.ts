import { formatDay } from '../../shared/formatDay.ts';
import { hasContent } from '../../shared/hasContent.ts';
import { isDate } from '../../shared/isDate.ts';
import { ratings } from '../../shared/lesson.ts';
import { revisionHistory } from '../../shared/revisionHistory.ts';
import { confirmRemove } from '../confirmRemove.ts';
import type { Stores } from '../db/Stores.ts';
import { trashCopy } from '../files/trashCopy.ts';
import { handle } from '../handle.ts';
import { today } from '../today.ts';
import { checkRevisionDay } from './checkRevisionDay.ts';
import { readLesson } from './readLesson.ts';

/** Rating a day, removing it or ending revision for just this lesson. */
export function registerRevisionIpc(root: string, stores: Stores): void {
  const store = stores.lessons;

  handle('rateRevision', (_event, lesson, day, rating) => {
    checkRevisionDay(readLesson(stores, lesson), day);
    if (!ratings.includes(rating)) throw new Error('Choose a revision rating.');
    store.rateRevision(lesson, day, rating);
  });

  handle('setRevisionFinished', (_event, ref, finished) => {
    const lesson = readLesson(stores, ref);
    if (!lesson.weeklyClass.revise || lesson.skip || lesson.date > today()) {
      throw new Error('This lesson isn’t available for revision.');
    }
    store.setRevisionFinished(lesson, finished);
  });

  handle('removeRevision', async (event, ref, day) => {
    const lesson = readLesson(stores, ref);
    if (!isDate(day) || !revisionHistory(lesson).some((entry) => entry.day === day)) {
      throw new Error('That revision day no longer exists.');
    }
    if (hasContent(lesson, day)) {
      const message = `Remove the revising on ${formatDay(day)}?`;
      const detail = 'Its notes and links are removed. The app’s copies of its files move to the Trash.';
      if (!(await confirmRemove(event.sender, message, detail))) return;
    }
    for (const file of store.filePaths(lesson, day)) await trashCopy(root, file);
    stores.transaction(() => store.removeRevision(lesson, day));
  });
}
