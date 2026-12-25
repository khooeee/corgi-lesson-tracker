import { isDate } from '../../shared/isDate.ts';
import type { Stores } from '../db/Stores.ts';
import { handle } from '../handle.ts';

/** Adding and removing days without classes. */
export function registerHolidayIpc({ holidays }: Stores): void {
  handle('addHoliday', (_event, { name, from, to }) => {
    if (!isDate(from) || !isDate(to)) throw new Error('Pick the first and last day.');
    if (to < from) throw new Error('The last day is before the first.');
    holidays.add({ name: name.trim() || 'Holiday', from, to });
  });

  handle('removeHoliday', (_event, id) => holidays.remove(id));
}
