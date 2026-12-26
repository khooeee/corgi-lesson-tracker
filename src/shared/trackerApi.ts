import type { EmailDraft } from './emailDraft.ts';
import type { GmailSetup } from './gmailSetup.ts';
import type { LessonPart, LessonRef, Rating, RevisedDay } from './lesson.ts';
import type { PracticeDetails } from './practice.ts';
import type { ReminderSetting } from './reminderSetting.ts';
import type { Holiday, Week } from './week.ts';
import type { ClassDetails } from './weeklyClass.ts';

/** What the window can ask the main process to do, as `window.tracker`. */
export interface TrackerApi {
  /** The week starting on `monday`, or the current one. */
  getWeek(monday: string | null): Promise<Week>;
  saveNotes(lesson: LessonRef, part: LessonPart, text: string): Promise<void>;
  rateRevision(lesson: LessonRef, day: RevisedDay, rating: Rating): Promise<void>;
  setRevisionFinished(lesson: LessonRef, finished: boolean): Promise<void>;
  /** Asks first when the day has anything added to it, which goes too. */
  removeRevision(lesson: LessonRef, day: RevisedDay): Promise<void>;
  setSkipped(lesson: LessonRef, skipped: boolean): Promise<void>;
  setMarkedDone(lesson: LessonRef, done: boolean): Promise<void>;
  /** Asks which files to add, then copies them. */
  addFiles(lesson: LessonRef, part: LessonPart): Promise<void>;
  /** Adds something that is online. */
  addLink(lesson: LessonRef, part: LessonPart, address: string): Promise<void>;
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
  addPractice(details: PracticeDetails): Promise<void>;
  /** Changes the name and first day. What it tracks stays the same. */
  editPractice(id: number, details: Pick<PracticeDetails, 'name' | 'startsOn'>): Promise<void>;
  /** Stops a practice from today on. Earlier days keep it. */
  removePractice(id: number): Promise<void>;
  /** Saves the minutes of a day, or 1 for a tick. Null clears the day. */
  setPracticeDay(id: number, date: string, amount: number | null): Promise<void>;
  getGmailSetup(): Promise<GmailSetup>;
  /** Remembers who the email goes to. */
  saveEmailTo(to: string): Promise<void>;
  /** Saves a draft in Gmail and opens it in the browser. It is never sent from here. */
  composeEmail(draft: EmailDraft): Promise<void>;
  getReminder(): Promise<ReminderSetting>;
  saveReminder(setting: ReminderSetting): Promise<void>;
  /** Shows what the reminder says right now. Today's still comes at its time. */
  showReminder(): Promise<void>;
}
