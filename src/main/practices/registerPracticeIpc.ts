import type { Stores } from '../db/Stores.ts';
import { handle } from '../handle.ts';
import { today } from '../today.ts';
import { cleanPractice } from './cleanPractice.ts';
import { editPractice } from './editPractice.ts';
import { removePractice } from './removePractice.ts';
import { setPracticeDay } from './setPracticeDay.ts';

/** Adding, editing and removing what is practiced every day, and filling in a day. */
export function registerPracticeIpc(stores: Stores): void {
  handle('addPractice', (_event, details) => stores.practices.add(cleanPractice(details)));
  handle('editPractice', (_event, id, details) => editPractice(stores, id, details));
  handle('removePractice', (_event, id) => removePractice(stores, id, today()));
  handle('setPracticeDay', (_event, id, date, amount) => setPracticeDay(stores, id, date, amount, today()));
}
