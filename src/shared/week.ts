import type { Lesson } from './lesson.ts';
import type { PracticeWeek } from './practice.ts';

export interface Holiday {
  id: number;
  name: string;
  from: string;
  to: string;
}

/** Everything the week page shows. */
export interface Week {
  today: string;
  monday: string;
  sunday: string;
  /** The first day of any class, or null with an empty timetable. */
  classesStart: string | null;
  lessons: Lesson[];
  /** Unfinished lessons from last week that are not late yet. Only on the current week. */
  stillDue: Lesson[];
  /** What is practiced every day. */
  practices: PracticeWeek[];
  holidays: Holiday[];
}
