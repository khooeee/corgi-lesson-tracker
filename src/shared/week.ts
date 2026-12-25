import type { Lesson } from './lesson.ts';

export interface Holiday {
  id: number;
  name: string;
  from: string;
  to: string;
}

export interface PianoDay {
  date: string;
  /** Null when nothing was entered. */
  minutes: number | null;
  /** `before` is a day before piano was tracked. */
  state: 'before' | 'practiced' | 'missed' | 'today' | 'upcoming';
}

/** Everything the week page shows. */
export interface Week {
  today: string;
  monday: string;
  sunday: string;
  /** The first day of any class, or null with an empty timetable. */
  classesStart: string | null;
  lessons: Lesson[];
  /** Lessons from before this week that still need journaling or revising, and are not late yet. Only on the current week. */
  stillDue: Lesson[];
  /** Lessons from any week whose recording or summary is out and not uploaded. */
  toUpload: Lesson[];
  piano: PianoDay[];
  holidays: Holiday[];
}
