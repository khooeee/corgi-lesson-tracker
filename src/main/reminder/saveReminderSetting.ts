import { isTime } from '../../shared/isTime.ts';
import { localDate } from '../../shared/localDate.ts';
import { localTime } from '../../shared/localTime.ts';
import type { ReminderSetting } from '../../shared/reminderSetting.ts';
import type { ConfigFile } from '../ConfigFile.ts';
import type { Stores } from '../db/Stores.ts';

/** Saves when to remind. A time still to come today reminds today, even if an earlier one already did. */
export function saveReminderSetting(stores: Stores, config: ConfigFile, { on, at }: ReminderSetting, now: Date): void {
  if (!isTime(at)) throw new Error('Enter a time such as 7:00 PM.');
  config.save({ reminder: { on, at } });
  if (at >= localTime(now)) stores.reminders.forget(localDate(now));
}
