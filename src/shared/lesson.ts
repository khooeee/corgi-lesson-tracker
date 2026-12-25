import type { WeeklyClass } from './weeklyClass.ts';

/** One class on one day. */
export interface LessonRef {
  classId: string;
  date: string;
}

export type FileKind = 'journal' | 'recording' | 'summary' | 'other';

/** A file or a link that was added to a lesson. */
export interface LessonFile {
  id: number;
  kind: FileKind;
  name: string;
  /** Where a link goes. A file has none. */
  url?: string;
}

export type Skip = { by: 'lesson' } | { by: 'holiday'; name: string };

/** What was saved for a lesson. */
export interface LessonRecord {
  journal: string;
  /** Days he revised, earliest first. */
  revisedOn: string[];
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
  /** The last day before the next class. Work after it still counts, but as late. */
  dueBy: string;
  progress: LessonProgress;
}
