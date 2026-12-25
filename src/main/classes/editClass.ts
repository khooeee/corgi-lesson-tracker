import type { LessonRef } from '../../shared/lesson.ts';
import { mondayOf } from '../../shared/mondayOf.ts';
import { scheduleChanges } from '../../shared/scheduleChanges.ts';
import type { ClassDetails } from '../../shared/weeklyClass.ts';
import type { Stores } from '../db/Stores.ts';
import { checkLesson } from '../lessons/checkLesson.ts';
import { changeClass } from './changeClass.ts';
import { cleanDetails } from './cleanDetails.ts';

/**
 * Saves a class that was edited from one of its lessons. A new day, or what it needs, applies from the week of
 * `from`, and everything else to every week. Only what differs from that lesson changes, so later weeks keep their own changes.
 */
export function editClass(stores: Stores, lesson: LessonRef, edited: ClassDetails, from: string): void {
  const { classes } = stores;
  const { classId } = lesson;
  const details = cleanDetails(edited);
  const was = checkLesson(stores, lesson);
  const changes = scheduleChanges(was, details);

  changeClass(stores, classId, () => {
    classes.describe(classId, details);
    if (details.startsOn !== was.startsOn) classes.setFirstDay(classId, details.startsOn);
    if (changes) classes.setSchedule(classId, changes, mondayOf(from));
  }, 'Pick a week after it, or a first day no later than it.');
}
