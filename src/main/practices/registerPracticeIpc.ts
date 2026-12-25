import { ipcMain } from 'electron';
import { localDate } from '../../shared/localDate.ts';
import type { PracticeDetails } from '../../shared/practice.ts';
import type { Stores } from '../db/Stores.ts';
import { cleanPractice } from './cleanPractice.ts';
import { editPractice } from './editPractice.ts';
import { removePractice } from './removePractice.ts';
import { setPracticeDay } from './setPracticeDay.ts';

/** Adding, editing and removing what is practiced every day, and filling in a day. */
export function registerPracticeIpc(stores: Stores): void {
  const today = () => localDate(new Date());

  ipcMain.handle('practice:add', (_event, details: PracticeDetails) => stores.practices.add(cleanPractice(details)));

  ipcMain.handle('practice:edit', (_event, id: number, details: Pick<PracticeDetails, 'name' | 'startsOn'>) => {
    editPractice(stores, id, details);
  });

  ipcMain.handle('practice:remove', (_event, id: number) => removePractice(stores, id, today()));

  ipcMain.handle('practice:set-day', (_event, id: number, date: string, amount: number | null) => {
    setPracticeDay(stores, id, date, amount, today());
  });
}
