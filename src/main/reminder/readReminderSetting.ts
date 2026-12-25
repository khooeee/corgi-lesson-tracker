import { isTime } from '../../shared/isTime.ts';
import type { ReminderSetting } from '../../shared/reminderSetting.ts';
import type { ConfigFile } from '../ConfigFile.ts';

/** The saved setting. Anything missing or mistyped in the file is as usual: on, at 7pm. */
export function readReminderSetting(config: ConfigFile): ReminderSetting {
  const saved = config.read().reminder;
  return { on: saved?.on !== false, at: isTime(saved?.at) ? saved.at : '19:00' };
}
