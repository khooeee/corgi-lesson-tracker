import { addDays } from './addDays.ts';
import { count } from './count.ts';
import type { Lesson } from './lesson.ts';

const names = new Intl.ListFormat('en-US');

/** What the evening reminder says, or null when nothing is waiting. `toEnter` names the practices with nothing entered today. */
export function reminderText(lessons: Lesson[], toEnter: string[], today: string): string | null {
  const open = lessons.filter((lesson) => lesson.progress.state === 'open');
  const toJournal = open.filter(({ weeklyClass, progress }) => weeklyClass.journal && !progress.journaled);
  // Each revision needs its own day, so these run out of days unless one is done tonight.
  const toRevise = open.filter((lesson) => {
    const missing = lesson.weeklyClass.revisions - lesson.revisedOn.length;
    if (missing <= 0 || today <= lesson.date || lesson.revisedOn.some((day) => day === today)) return false;
    return addDays(today, missing - 1) >= lesson.dueBy;
  });
  const toUpload = lessons.filter(
    ({ progress }) => progress.upload === 'missing' && (progress.state === 'open' || progress.state === 'late'),
  );

  const parts = [];
  if (toEnter.length) parts.push(`Enter today’s ${names.format(toEnter)}.`);
  if (toUpload.length) parts.push(`${count(toUpload.length, 'class needs its lesson content', 'classes need their lesson content')}.`);
  if (toJournal.length) parts.push(`${count(toJournal.length, 'class is', 'classes are')} not journaled.`);
  if (toRevise.length) parts.push(`${count(toRevise.length, 'class needs', 'classes need')} revising tonight.`);
  return parts.length ? parts.join(' ') : null;
}
