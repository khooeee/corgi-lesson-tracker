import { mondayOf } from '../../shared/mondayOf.ts';
import type { LessonRef } from '../../shared/lesson.ts';
import { lessonsBetween } from '../../shared/lessonsBetween.ts';
import type { ClassDetails } from '../../shared/weeklyClass.ts';
import type { Stores } from '../db/Stores.ts';
import { changeClass } from './changeClass.ts';
import { cleanDetails } from './cleanDetails.ts';

/**
 * Saves a class that was edited from one of its lessons. A new day, or what it needs, applies from the week of
 * `from`, and everything else to every week. Only what differs from that lesson changes, so later weeks keep their own changes.
 */
export function editClass(stores: Stores, { classId, date }: LessonRef, edited: ClassDetails, from: string): void {
  const details = cleanDetails(edited);
  const monday = mondayOf(from);
  const was = lessonsBetween(stores.classes.all(), date, date).find(({ weeklyClass }) => weeklyClass.id === classId);
  if (!was) throw new Error('There is no such class on that day.');
  const { weekday, startsOn, journal, revisions, upload } = was.weeklyClass;

  changeClass(stores, classId, () => {
    stores.classes.describe(classId, details);
    if (details.startsOn !== startsOn) stores.classes.setFirstDay(classId, details.startsOn);
    if (details.weekday !== weekday) stores.classes.setWeekday(classId, details.weekday, monday);
    if (details.journal !== journal) stores.classes.setJournal(classId, details.journal, monday);
    if (details.revisions !== revisions) stores.classes.setRevisions(classId, details.revisions, monday);
    if (details.upload !== upload) stores.classes.setUpload(classId, details.upload, monday);
  }, 'Pick a week after it, or a first day no later than it.');
}
