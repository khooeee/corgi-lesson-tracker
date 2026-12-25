import type { ConfigFile } from '../ConfigFile.ts';
import type { Stores } from '../db/Stores.ts';
import { handle } from '../handle.ts';
import { today } from '../today.ts';
import { readReminderSetting } from './readReminderSetting.ts';
import { saveReminderSetting } from './saveReminderSetting.ts';
import { showReminder } from './showReminder.ts';
import { whatIsWaiting } from './whatIsWaiting.ts';

/** Changing when the reminder comes, and showing it right away. */
export function registerReminderIpc(stores: Stores, config: ConfigFile): void {
  handle('getReminder', () => readReminderSetting(config));
  handle('saveReminder', (_event, setting) => saveReminderSetting(stores, config, setting, new Date()));
  handle('showReminder', () => showReminder(whatIsWaiting(stores, today()) ?? 'Nothing is waiting.'));
}
