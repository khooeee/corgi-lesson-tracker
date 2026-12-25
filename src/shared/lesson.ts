import type { WeeklyClass } from './weeklyClass.ts';

/** One class on one day. */
export interface LessonRef {
  classId: string;
  date: string;
}

/** A day a lesson was revised, as `YYYY-MM-DD`. */
export type RevisedDay = `${number}-${number}-${number}`;

/** A part of a lesson that things are added to. Each revised day is a part of its own, named by that day. */
export type LessonPart = 'content' | 'journal' | RevisedDay;

/** A file or a link that was added to a part of a lesson. */
export interface LessonFile {
  id: number;
  part: LessonPart;
  name: string;
  /** Where a link goes. A file has none. */
  url?: string;
}

export type Skip = { by: 'lesson' } | { by: 'holiday'; name: string };

/** What was saved for a lesson. */
export interface LessonRecord {
  /** What was typed for each part that has any. */
  notes: Partial<Record<LessonPart, string>>;
  /** Days it was revised, earliest first. */
  revisedOn: RevisedDay[];
  files: LessonFile[];
  skip: Skip | null;
}

export interface LessonProgress {
  journaled: boolean;
  revised: boolean;
  /** `none` when this class has nothing to upload, `later` before the class is held. */
  upload: 'none' | 'later' | 'missing' | 'done';
  /** `none` when this class needs nothing, so it is never due, done or late. */
  state: 'none' | 'skipped' | 'upcoming' | 'open' | 'late' | 'done';
}

export interface Lesson extends LessonRef, LessonRecord {
  weeklyClass: WeeklyClass;
  /** The last day before the next class. A missing journal or upload makes the lesson late after it. Revising never does. */
  dueBy: string;
  progress: LessonProgress;
}
