import type { ConfigFile } from './ConfigFile.ts';
import { registerClassIpc } from './classes/registerClassIpc.ts';
import type { Stores } from './db/Stores.ts';
import { registerEmailIpc } from './email/registerEmailIpc.ts';
import { registerFileIpc } from './files/registerFileIpc.ts';
import { registerHolidayIpc } from './holidays/registerHolidayIpc.ts';
import { registerLessonIpc } from './lessons/registerLessonIpc.ts';
import { registerRevisionIpc } from './lessons/registerRevisionIpc.ts';
import { registerPracticeIpc } from './practices/registerPracticeIpc.ts';
import { registerReminderIpc } from './reminder/registerReminderIpc.ts';

/** Answers everything the window asks for. `root` is the data folder. */
export function registerIpc(root: string, stores: Stores, config: ConfigFile): void {
  registerLessonIpc(stores, config);
  registerRevisionIpc(root, stores);
  registerFileIpc(root, stores);
  registerClassIpc(stores);
  registerPracticeIpc(stores);
  registerHolidayIpc(stores);
  registerEmailIpc(config);
  registerReminderIpc(stores, config);
}
