import type { Lesson, LessonRef, Revision } from './lesson.ts';
import type { PracticeWeek } from './practice.ts';

export interface Holiday {
  id: number;
  name: string;
  from: string;
  to: string;
}

/** An earlier week, and how many of its classes are still to finish. */
export interface UnfinishedWeek {
  monday: string;
  unfinished: number;
}

/** Just what the picker needs, without every lesson's notes, files and full history. */
export interface RevisionChoice extends LessonRef {
  name: string;
  last?: Revision;
  /** A lesson finished after today's revision still appears as done in today's picks. */
  revision: Lesson['revision'];
}

export interface GardenPage {
  monday: string;
  classes: number;
}

/** Everything the week page shows. */
export interface Week {
  today: string;
  monday: string;
  sunday: string;
  /** Sticker choices by lowercased class or practice name. */
  subjectAliases: Record<string, string>;
  /** The first day of any class, or null with an empty timetable. */
  classesStart: string | null;
  lessons: Lesson[];
  /** One keepsake per completed week, in the order they were earned. */
  garden: GardenPage[];
  /** Unfinished lessons from last week whose next class hasn't come round yet. Only on the current week. */
  stillDue: Lesson[];
  /** Today's picks and the full list span all weeks. Both are shown only on the current week. */
  suggestions: RevisionChoice[];
  unfinishedRevisions: RevisionChoice[];
  /** Every week before the current one with classes to finish, earliest first. On a later week, the current one too. */
  unfinishedWeeks: UnfinishedWeek[];
  /** What is practiced every day. */
  practices: PracticeWeek[];
  holidays: Holiday[];
}
