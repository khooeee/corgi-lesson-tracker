import { buildLesson } from '../../shared/buildLesson.ts';
import type { Lesson, Skip } from '../../shared/lesson.ts';
import { lessonsBetween } from '../../shared/lessonsBetween.ts';
import type { Stores } from '../db/Stores.ts';

/** Every lesson in a range of days, with what was saved for it and where it stands. */
export function readLessons(stores: Stores, from: string, to: string, today: string): Lesson[] {
  const recordOf = stores.lessons.read(from, to);
  const holidays = stores.holidays.between(from, to);

  return lessonsBetween(stores.classes.all(), from, to).map(({ weeklyClass, date }) => {
    const { skipped, ...record } = recordOf({ classId: weeklyClass.id, date });
    const holiday = holidays.find((day) => day.from <= date && date <= day.to);
    let skip: Skip | null = null;
    if (holiday) skip = { by: 'holiday', name: holiday.name };
    else if (skipped) skip = { by: 'lesson' };
    return buildLesson(weeklyClass, date, { ...record, skip }, today);
  });
}
