import { localDate } from '../../shared/localDate.ts';
import { localTime } from '../../shared/localTime.ts';
import type { ReminderSetting } from '../../shared/reminderSetting.ts';
import type { Stores } from '../db/Stores.ts';

/** Whether today's time has come and today wasn't checked yet. */
export function isReminderDue({ reminders }: Stores, { on, at }: ReminderSetting, now: Date): boolean {
  return on && localTime(now) >= at && !reminders.wasChecked(localDate(now));
}
