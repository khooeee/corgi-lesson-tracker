import type { WeeklyClass } from './weeklyClass.ts';

/** One class on one day. */
export interface LessonRef {
  classId: string;
  date: string;
}

/** A day a lesson was revised, as `YYYY-MM-DD`. */
export type RevisedDay = `${number}-${number}-${number}`;

export const ratings = ['Hard', 'Good', 'Easy'] as const;
export type Rating = (typeof ratings)[number];

export interface Revision {
  day: RevisedDay;
  /** Days saved before adaptive revision have no rating. */
  rating: Rating | null;
}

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
  revisions: Revision[];
  revisionFinished: boolean;
  files: LessonFile[];
  skip: Skip | null;
  /** Optional mark for this date. Null when the lesson can't be marked by hand. */
  markedDone: boolean | null;
}

export interface LessonProgress {
  journaled: boolean;
  /** `none` when this class has nothing to upload, `later` before the class is held. */
  upload: 'none' | 'later' | 'missing' | 'done';
  /** `none` keeps a class with no required work out of progress counts, even when marked done. */
  state: 'none' | 'skipped' | 'upcoming' | 'open' | 'late' | 'done';
}

export interface Lesson extends LessonRef, LessonRecord {
  weeklyClass: WeeklyClass;
  /** Only active lessons have a suggested next day. */
  revision: { next: string; ready: boolean; suggestFinish: boolean } | null;
  /** The last day before the next class. A missing journal or upload makes the lesson late after it. Revising never does. */
  dueBy: string;
  progress: LessonProgress;
}
