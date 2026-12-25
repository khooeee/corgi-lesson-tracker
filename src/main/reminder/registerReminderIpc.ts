import { ipcMain } from 'electron';
import { localDate } from '../../shared/localDate.ts';
import type { ReminderSetting } from '../../shared/reminderSetting.ts';
import type { ConfigFile } from '../ConfigFile.ts';
import type { Stores } from '../db/Stores.ts';
import { readReminderSetting } from './readReminderSetting.ts';
import { saveReminderSetting } from './saveReminderSetting.ts';
import { showReminder } from './showReminder.ts';
import { whatIsWaiting } from './whatIsWaiting.ts';

/** Changing when the reminder comes, and showing it right away. */
export function registerReminderIpc(stores: Stores, config: ConfigFile): void {
  ipcMain.handle('reminder:get', () => readReminderSetting(config));

  ipcMain.handle('reminder:save', (_event, setting: ReminderSetting) =>
    saveReminderSetting(stores, config, setting, new Date()),
  );

  ipcMain.handle('reminder:show', () => showReminder(whatIsWaiting(stores, localDate(new Date())) ?? 'Nothing is waiting.'));
}
