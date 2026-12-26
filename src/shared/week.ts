import type { Lesson } from './lesson.ts';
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
  /** Unfinished lessons from last week whose next class hasn't come round yet. Only on the current week. */
  stillDue: Lesson[];
  /** Today's suggestions can come from any week. */
  suggestions: Lesson[];
  /** Every week before the current one with classes to finish, earliest first. On a later week, the current one too. */
  unfinishedWeeks: UnfinishedWeek[];
  /** What is practiced every day. */
  practices: PracticeWeek[];
  holidays: Holiday[];
}
