import { localDate } from '../../shared/localDate.ts';
import { reminderText } from '../../shared/reminderText.ts';
import type { Stores } from '../db/Stores.ts';
import { readLessonsSoFar } from '../lessons/readLessonsSoFar.ts';
import { practicesToEnter } from '../practices/practicesToEnter.ts';
import { showReminder } from './showReminder.ts';

const REMINDER_HOUR = 19;

/** Checks once each evening whether something is waiting. Looks every minute, since a timer drifts while the Mac sleeps. */
export function startReminders(stores: Stores): void {
  const check = () => {
    const now = new Date();
    const today = localDate(now);
    if (now.getHours() < REMINDER_HOUR || stores.reminders.wasChecked(today)) return;
    stores.reminders.markChecked(today);
    const lessons = readLessonsSoFar(stores, today);
    const text = reminderText(lessons, practicesToEnter(stores, today), today);
    if (text) showReminder(text);
  };
  check();
  setInterval(check, 60_000);
}
