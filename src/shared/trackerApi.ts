import type { FileKind, LessonRef } from './lesson.ts';
import type { Holiday, Week } from './week.ts';
import type { ClassDetails, ClassUpload } from './weeklyClass.ts';

/** What the window can ask the main process to do, as `window.tracker`. */
export interface TrackerApi {
  /** The week starting on `monday`, or the current one. */
  getWeek(monday: string | null): Promise<Week>;
  saveJournal(lesson: LessonRef, text: string): Promise<void>;
  addRevision(lesson: LessonRef, date: string): Promise<void>;
  removeRevision(lesson: LessonRef, date: string): Promise<void>;
  setSkipped(lesson: LessonRef, skipped: boolean): Promise<void>;
  /** Asks which files to add, then copies them. */
  addFiles(lesson: LessonRef, kind: FileKind): Promise<void>;
  /** Adds a recording or summary that is online. */
  addLink(lesson: LessonRef, kind: ClassUpload, address: string): Promise<void>;
  /** Opens a file in its app, or a link in the browser. */
  openFile(id: number): Promise<void>;
  /** Asks first, then forgets a link, or moves the app's copy of a file to the Trash. */
  removeFile(id: number): Promise<void>;
  addClass(details: ClassDetails): Promise<void>;
  /** Changes the class of a lesson. A new day, or what it needs, applies from the week of `from`, the rest to every week. */
  editClass(lesson: LessonRef, details: ClassDetails, from: string): Promise<void>;
  /** Takes a class off the timetable from the week of `from`. Earlier weeks keep it. */
  removeClass(classId: string, from: string): Promise<void>;
  addHoliday(holiday: Omit<Holiday, 'id'>): Promise<void>;
  removeHoliday(id: number): Promise<void>;
  /** Null clears the day. */
  setPiano(date: string, minutes: number | null): Promise<void>;
}
