import { count } from './count.ts';
import { isUnfinished } from './isUnfinished.ts';
import type { Lesson } from './lesson.ts';

const names = new Intl.ListFormat('en-US');

/**
 * What the daily reminder says, or null when nothing is waiting. `toEnter` names the practices with nothing entered today.
 * Revising is left out, since it has no deadline.
 */
export function reminderText(lessons: Lesson[], toEnter: string[]): string | null {
  const open = lessons.filter((lesson) => lesson.progress.state === 'open');
  const toJournal = open.filter(({ weeklyClass, progress }) => weeklyClass.journal && !progress.journaled);
  const toUpload = lessons.filter((lesson) => isUnfinished(lesson) && lesson.progress.upload === 'missing');

  const parts = [];
  if (toEnter.length) parts.push(`Enter today’s ${names.format(toEnter)}.`);
  if (toUpload.length) parts.push(`${count(toUpload.length, 'class needs its lesson content', 'classes need their lesson content')}.`);
  if (toJournal.length) parts.push(`${count(toJournal.length, 'class is', 'classes are')} not journaled.`);
  return parts.length ? parts.join(' ') : null;
}
