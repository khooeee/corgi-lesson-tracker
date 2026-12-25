/** One line of the timetable. The timetable is only in the database, never in this repo. */
export interface WeeklyClass {
  /** Saved with every record and used as a folder name. Never change or reuse one. */
  id: string;
  name: string;
  /** The program a class belongs to, when it is one of several. */
  program?: string;
  /** 1 for Monday to 7 for Sunday. */
  weekday: number;
  /** 24-hour, such as `15:30`. Null when it isn't known. */
  startsAt: string | null;
  endsAt: string | null;
  /** The first day it can be held. Nothing before it is expected. */
  startsOn: string;
  /** What must be uploaded after every lesson, and how many days after it that is available. */
  upload?: { kind: 'recording' | 'summary'; readyAfterDays: number };
}
