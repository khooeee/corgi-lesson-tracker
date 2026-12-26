import { isRevisedDay } from '../../shared/isRevisedDay.ts';
import type { LessonPart, LessonRef } from '../../shared/lesson.ts';
import { revisionHistory } from '../../shared/revisionHistory.ts';
import type { Stores } from '../db/Stores.ts';
import { checkLesson } from './checkLesson.ts';
import { checkRevisionDay } from './checkRevisionDay.ts';
import { readLesson } from './readLesson.ts';

/** Returns true only when this save will start a new revision draft. */
export function checkLessonPart(stores: Stores, lesson: LessonRef, part: LessonPart, allowNew = true): boolean {
  if (part === 'content' || part === 'journal') {
    checkLesson(stores, lesson);
    return false;
  }
  if (!isRevisedDay(part)) throw new Error('Pick a revision date.');
  const current = readLesson(stores, lesson);
  if (revisionHistory(current).some(({ day }) => day === part)) return false;
  if (!allowNew) throw new Error('That revision day no longer exists.');
  checkRevisionDay(current, part);
  return true;
}
