import { formatDay } from '../../shared/formatDay.ts';
import { hasContent } from '../../shared/hasContent.ts';
import { isDate } from '../../shared/isDate.ts';
import { ratings, type LessonRef } from '../../shared/lesson.ts';
import { confirmRemove } from '../confirmRemove.ts';
import type { Stores } from '../db/Stores.ts';
import { trashCopy } from '../files/trashCopy.ts';
import { handle } from '../handle.ts';
import { today } from '../today.ts';
import { checkLesson } from './checkLesson.ts';
import { readLessons } from './readLessons.ts';

/** Rating a day, removing it or ending revision for just this lesson. */
export function registerRevisionIpc(root: string, stores: Stores): void {
  const store = stores.lessons;

  function revisableLesson({ classId, date }: LessonRef) {
    const lesson = isDate(date) && readLessons(stores, date, date, today()).find((item) => item.classId === classId);
    if (!lesson || !lesson.weeklyClass.revise || lesson.skip || date > today()) {
      throw new Error('This lesson isn’t available for revision.');
    }
    return lesson;
  }

  handle('rateRevision', (_event, lesson, day, rating) => {
    if (!isDate(day) || day <= lesson.date) throw new Error('Pick a day after the class.');
    if (day > today()) throw new Error('That day hasn’t happened yet.');
    if (!ratings.includes(rating)) throw new Error('Choose a revision rating.');
    if (revisableLesson(lesson).revisionFinished) throw new Error('Resume revising this lesson first.');
    store.rateRevision(lesson, day, rating);
  });

  handle('setRevisionFinished', (_event, lesson, finished) => {
    revisableLesson(lesson);
    store.setRevisionFinished(lesson, finished);
  });

  handle('removeRevision', async (event, lesson, day) => {
    checkLesson(stores, lesson);
    if (!isDate(day) || !store.isRevised(lesson, day)) throw new Error('That revision day no longer exists.');
    if (hasContent(store.read(lesson.date, lesson.date)(lesson), day)) {
      const message = `Remove the revising on ${formatDay(day)}?`;
      const detail = 'Its notes and links are removed. The app’s copies of its files move to the Trash.';
      if (!(await confirmRemove(event.sender, message, detail))) return;
    }
    for (const file of store.filePaths(lesson, day)) await trashCopy(root, file);
    stores.transaction(() => store.removeRevision(lesson, day));
  });
}
