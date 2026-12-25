import { ipcMain } from 'electron';
import { isDate } from '../shared/isDate.ts';
import type { LessonRef } from '../shared/lesson.ts';
import { localDate } from '../shared/localDate.ts';
import { mondayOf } from '../shared/mondayOf.ts';
import type { Holiday } from '../shared/week.ts';
import type { Stores } from './db/Stores.ts';
import { checkLesson } from './lessons/checkLesson.ts';
import { readWeek } from './lessons/readWeek.ts';

/** Answers the window's requests, except the ones about files and the timetable. */
export function registerIpc(stores: Stores): void {
  const today = () => localDate(new Date());

  ipcMain.handle('week:get', (_event, monday: string | null) => readWeek(stores, mondayOf(monday ?? today()), today()));

  ipcMain.handle('journal:save', (_event, lesson: LessonRef, text: string) => {
    checkLesson(stores.classes.all(), lesson);
    stores.lessons.saveJournal(lesson, text);
  });

  ipcMain.handle('revision:add', (_event, lesson: LessonRef, date: string) => {
    checkLesson(stores.classes.all(), lesson);
    if (!isDate(date) || date <= lesson.date) throw new Error('Pick a day after the class.');
    if (date > today()) throw new Error('That day hasn’t happened yet.');
    stores.lessons.addRevision(lesson, date);
  });

  ipcMain.handle('revision:remove', (_event, lesson: LessonRef, date: string) => {
    stores.lessons.removeRevision(lesson, date);
  });

  ipcMain.handle('lesson:skip', (_event, lesson: LessonRef, skipped: boolean) => {
    checkLesson(stores.classes.all(), lesson);
    stores.lessons.setSkipped(lesson, skipped);
  });

  ipcMain.handle('holiday:add', (_event, { name, from, to }: Omit<Holiday, 'id'>) => {
    if (!isDate(from) || !isDate(to)) throw new Error('Pick the first and last day.');
    if (to < from) throw new Error('The last day is before the first.');
    stores.holidays.add({ name: name.trim() || 'Holiday', from, to });
  });

  ipcMain.handle('holiday:remove', (_event, id: number) => stores.holidays.remove(id));

  ipcMain.handle('piano:set', (_event, date: string, minutes: number | null) => {
    if (!isDate(date) || date > today()) throw new Error('That day hasn’t happened yet.');
    if (minutes !== null && !(Number.isInteger(minutes) && minutes >= 0 && minutes <= 1440)) {
      throw new Error('Enter whole minutes, up to 1440 for a day.');
    }
    stores.piano.set(date, minutes);
  });
}
