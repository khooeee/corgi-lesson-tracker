import { addDays } from '../../shared/addDays.ts';
import { firstClassDay } from '../../shared/firstClassDay.ts';
import { mondayOf } from '../../shared/mondayOf.ts';
import { revisionSuggestions } from '../../shared/revisionSuggestions.ts';
import type { Week } from '../../shared/week.ts';
import type { Stores } from '../db/Stores.ts';
import { readPracticeWeek } from '../practices/readPracticeWeek.ts';
import { readLessons } from './readLessons.ts';
import { readLessonsSoFar } from './readLessonsSoFar.ts';
import { readUnfinishedWeeks } from './readUnfinishedWeeks.ts';

/** Everything the week page shows for the week starting on `monday`. */
export function readWeek(stores: Stores, monday: string, today: string, subjectAliases: Week['subjectAliases']): Week {
  const sunday = addDays(monday, 6);
  const history = readLessonsSoFar(stores, today);
  const current = monday === mondayOf(today);

  return {
    today,
    monday,
    sunday,
    subjectAliases,
    classesStart: firstClassDay(stores.classes.all()),
    lessons: readLessons(stores, monday, sunday, today),
    stillDue: current
      ? history.filter(({ date, progress }) => date < monday && progress.state === 'open')
      : [],
    suggestions: current ? revisionSuggestions(history, today) : [],
    unfinishedWeeks: readUnfinishedWeeks(history, monday, today),
    practices: readPracticeWeek(stores, monday, today),
    holidays: stores.holidays.between(monday, sunday),
  };
}
