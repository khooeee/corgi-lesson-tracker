import type { Lesson } from './lesson.ts';

/** What he still has to do for a lesson, in the words of the class form. Empty when nothing is owed yet, or any more. */
export function outstandingWork({ weeklyClass, progress, revisedOn }: Lesson): string[] {
  if (progress.state !== 'open' && progress.state !== 'late') return [];
  return [
    progress.upload === 'missing' && 'Upload lesson content',
    weeklyClass.journal && !progress.journaled && 'Journal',
    !progress.revised && `Revise (${revisedOn.length} of ${weeklyClass.revisions} done)`,
  ].filter((work) => work !== false);
}
