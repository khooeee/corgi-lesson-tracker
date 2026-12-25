import { mondayOf } from '../../shared/mondayOf.ts';
import type { Stores } from '../db/Stores.ts';
import { handle } from '../handle.ts';
import { today } from '../today.ts';
import { checkLesson } from './checkLesson.ts';
import { checkLessonPart } from './checkLessonPart.ts';
import { readWeek } from './readWeek.ts';

/** Reading a week, and saving a lesson's notes and whether it is skipped. */
export function registerLessonIpc(stores: Stores): void {
  handle('getWeek', (_event, monday) => readWeek(stores, mondayOf(monday ?? today()), today()));

  handle('saveNotes', (_event, lesson, part, text) => {
    checkLessonPart(stores, lesson, part);
    stores.lessons.saveNotes(lesson, part, text);
  });

  handle('setSkipped', (_event, lesson, skipped) => {
    checkLesson(stores, lesson);
    stores.lessons.setSkipped(lesson, skipped);
  });
}
