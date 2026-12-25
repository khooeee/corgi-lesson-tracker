import { addDays } from '../../shared/addDays.ts';
import { firstClassDay } from '../../shared/firstClassDay.ts';
import { mondayOf } from '../../shared/mondayOf.ts';
import { pianoDay } from '../../shared/pianoDay.ts';
import type { Week } from '../../shared/week.ts';
import type { Stores } from '../db/Stores.ts';
import { readLessons } from './readLessons.ts';

/** Everything the week page shows for the week starting on `monday`. */
export function readWeek(stores: Stores, monday: string, today: string): Week {
  const sunday = addDays(monday, 6);

  return {
    today,
    monday,
    sunday,
    classesStart: firstClassDay(stores.classes.all()),
    lessons: readLessons(stores, monday, sunday, today),
    stillDue:
      monday === mondayOf(today)
        ? readLessons(stores, addDays(monday, -7), addDays(monday, -1), today).filter(
            ({ progress }) => progress.state === 'open',
          )
        : [],
    piano: Array.from({ length: 7 }, (_, index) => {
      const date = addDays(monday, index);
      return pianoDay(date, stores.piano.minutesOn(date), today);
    }),
    holidays: stores.holidays.between(monday, sunday),
  };
}
