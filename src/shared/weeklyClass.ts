/** What you fill in for a class. One without a journal, revising or an upload is only shown on its day. */
export interface ClassDetails {
  name: string;
  /** The program or teacher a class belongs to, when it has one. */
  program?: string;
  /** 1 for Monday to 7 for Sunday. */
  weekday: number;
  /** 24-hour, such as `15:30`. Null when it isn't known. */
  startsAt: string | null;
  endsAt: string | null;
  /** The first day it can be held. Nothing before it is expected. */
  startsOn: string;
  /** Whether every lesson needs a journal entry. */
  journal: boolean;
  /** How many different days every lesson must be revised, all after the lesson's own day. 0 when it needn't be. */
  revisions: number;
  /** Whether every lesson needs its content uploaded, such as a recording or a summary. */
  upload: boolean;
}

/** What can change from some week on. The rest of a class is the same in every week. */
export type ClassSchedule = Pick<ClassDetails, 'weekday' | 'journal' | 'revisions' | 'upload'>;

/**
 * One line of the timetable, over the days it stays the same. A class that changed its day, or what it
 * needs, has a line for each stretch of days, all with its id. The timetable is only in the database, never in this repo.
 */
export interface WeeklyClass extends ClassDetails {
  /** Saved with every record and used as a folder name. Never change or reuse one. */
  id: string;
  from: string;
  /** The last day of the stretch, or null when it goes on. */
  to: string | null;
}
