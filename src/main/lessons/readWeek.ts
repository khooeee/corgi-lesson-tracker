import { addDays } from '../../shared/addDays.ts';
import { firstClassDay } from '../../shared/firstClassDay.ts';
import { mondayOf } from '../../shared/mondayOf.ts';
import { revisionSuggestions } from '../../shared/revisionSuggestions.ts';
import type { Week } from '../../shared/week.ts';
import type { Stores } from '../db/Stores.ts';
import { readPracticeWeek } from '../practices/readPracticeWeek.ts';
import { growGarden } from './growGarden.ts';
import { readLessons } from './readLessons.ts';
import { readUnfinishedWeeks } from './readUnfinishedWeeks.ts';

/** Everything the week page shows for the week starting on `monday`. */
export function readWeek(stores: Stores, monday: string, today: string, subjectAliases: Week['subjectAliases']): Week {
  const sunday = addDays(monday, 6);
  const thisWeek = mondayOf(today);
  const current = monday === thisWeek;
  const classesStart = firstClassDay(stores.classes.all());
  // The garden needs the whole week, but revision and overdue work only look through today.
  const throughSunday = classesStart ? readLessons(stores, classesStart, addDays(thisWeek, 6), today) : [];
  const history = throughSunday.filter(({ date }) => date <= today);
  const lessons = monday > thisWeek ? readLessons(stores, monday, sunday, today)
    : throughSunday.filter(({ date }) => date >= monday && date <= sunday);

  return {
    today,
    monday,
    sunday,
    subjectAliases,
    classesStart,
    lessons,
    garden: growGarden(stores, monday > thisWeek ? throughSunday.concat(lessons) : throughSunday),
    stillDue: current
      ? history.filter(({ date, progress }) => date < monday && progress.state === 'open')
      : [],
    ...revisionSuggestions(current ? history : [], today),
    unfinishedWeeks: readUnfinishedWeeks(history, monday, today),
    practices: readPracticeWeek(stores, monday, today),
    holidays: stores.holidays.between(monday, sunday),
  };
}
