import { localDate } from '../../shared/localDate.ts';
import type { ConfigFile } from '../ConfigFile.ts';
import type { Stores } from '../db/Stores.ts';
import { isReminderDue } from './isReminderDue.ts';
import { readReminderSetting } from './readReminderSetting.ts';
import { showReminder } from './showReminder.ts';
import { whatIsWaiting } from './whatIsWaiting.ts';

/** Checks once each day whether something is waiting. Looks every minute, since a timer drifts while the Mac sleeps. */
export function startReminders(stores: Stores, config: ConfigFile): void {
  const readSetting = () => {
    try {
      return readReminderSetting(config);
    } catch {
      // The Set Daily Reminder panel says what is wrong with the file. An error here would interrupt every minute.
      return null;
    }
  };
  const check = () => {
    const now = new Date();
    const setting = readSetting();
    if (!setting || !isReminderDue(stores, setting, now)) return;
    const today = localDate(now);
    stores.reminders.markChecked(today);
    const text = whatIsWaiting(stores, today);
    if (text) showReminder(text);
  };
  check();
  setInterval(check, 60_000);
}
