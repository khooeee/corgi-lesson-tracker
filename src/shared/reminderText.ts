import { addDays } from './addDays.ts';
import type { Lesson } from './lesson.ts';
import { revisionsNeeded } from './revisionsNeeded.ts';

const count = (total: number, one: string, many: string) => `${total} ${total === 1 ? one : many}`;

/** What the evening reminder says, or null when nothing is waiting. */
export function reminderText(lessons: Lesson[], pianoMinutes: number | null, today: string): string | null {
  const open = lessons.filter((lesson) => lesson.progress.state === 'open');
  const toJournal = open.filter(({ weeklyClass, progress }) => weeklyClass.journal && !progress.journaled);
  // Each revision needs its own day, so these run out of days unless he revises tonight.
  const toRevise = open.filter((lesson) => {
    const missing = revisionsNeeded - lesson.revisedOn.length;
    if (!lesson.weeklyClass.revise || missing <= 0 || today <= lesson.date || lesson.revisedOn.includes(today)) return false;
    return addDays(today, missing - 1) >= lesson.dueBy;
  });
  const toUpload = lessons.filter(
    ({ progress }) => progress.upload === 'missing' && (progress.state === 'open' || progress.state === 'late'),
  );

  const parts = [];
  if (pianoMinutes === null) parts.push('Enter today’s piano time.');
  if (toUpload.length) parts.push(`${count(toUpload.length, 'class needs its recording or summary', 'classes need their recording or summary')}.`);
  if (toJournal.length) parts.push(`${count(toJournal.length, 'class is', 'classes are')} not journaled.`);
  if (toRevise.length) parts.push(`${count(toRevise.length, 'class needs', 'classes need')} revising tonight.`);
  return parts.length ? parts.join(' ') : null;
}
