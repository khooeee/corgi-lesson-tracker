import { isDate } from '../../shared/isDate.ts';
import { mondayOf } from '../../shared/mondayOf.ts';
import type { ConfigFile } from '../ConfigFile.ts';
import type { Stores } from '../db/Stores.ts';
import { handle } from '../handle.ts';
import { today } from '../today.ts';
import { checkLesson } from './checkLesson.ts';
import { checkLessonPart } from './checkLessonPart.ts';
import { readLessons } from './readLessons.ts';
import { readWeek } from './readWeek.ts';

/** Reading a week and saving notes, skips and optional done marks. */
export function registerLessonIpc(stores: Stores, config: ConfigFile): void {
  handle('getWeek', (_event, monday) => {
    const date = today();
    return readWeek(stores, mondayOf(monday ?? date), date, config.subjectAliases());
  });

  handle('saveNotes', (_event, lesson, part, text) => {
    checkLessonPart(stores, lesson, part);
    stores.lessons.saveNotes(lesson, part, text);
  });

  handle('setSkipped', (_event, lesson, skipped) => {
    checkLesson(stores, lesson);
    stores.lessons.setSkipped(lesson, skipped);
  });

  handle('setMarkedDone', (_event, { classId, date }, done) => {
    const lesson = isDate(date) && readLessons(stores, date, date, today()).find((item) => item.classId === classId);
    if (!lesson || lesson.markedDone === null) throw new Error('This class can’t be marked done by hand.');
    stores.lessons.setMarkedDone(lesson, done);
  });
}
