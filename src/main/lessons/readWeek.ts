import { addDays } from '../../shared/addDays.ts';
import { firstClassDay } from '../../shared/firstClassDay.ts';
import { mondayOf } from '../../shared/mondayOf.ts';
import type { Week } from '../../shared/week.ts';
import type { Stores } from '../db/Stores.ts';
import { readPracticeWeek } from '../practices/readPracticeWeek.ts';
import { readLessons } from './readLessons.ts';
import { readUnfinishedWeeks } from './readUnfinishedWeeks.ts';

/** Everything the week page shows for the week starting on `monday`. */
export function readWeek(stores: Stores, monday: string, today: string, subjectAliases: Week['subjectAliases']): Week {
  const sunday = addDays(monday, 6);

  return {
    today,
    monday,
    sunday,
    subjectAliases,
    classesStart: firstClassDay(stores.classes.all()),
    lessons: readLessons(stores, monday, sunday, today),
    stillDue:
      monday === mondayOf(today)
        ? readLessons(stores, addDays(monday, -7), addDays(monday, -1), today).filter(
            ({ progress, dueBy }) => progress.state === 'open' && today <= dueBy,
          )
        : [],
    unfinishedWeeks: readUnfinishedWeeks(stores, monday, today),
    practices: readPracticeWeek(stores, monday, today),
    holidays: stores.holidays.between(monday, sunday),
  };
}
