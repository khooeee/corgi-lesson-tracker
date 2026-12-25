import type { Lesson } from './lesson.ts';

export interface ProgressItem {
  label: string;
  done: boolean;
}

/** Everything a lesson needs and whether each is done. Empty before the class is held, when skipped, or when it needs nothing. */
export function progressItems({ weeklyClass, progress, revisedOn }: Lesson): ProgressItem[] {
  if (progress.state === 'none' || progress.state === 'skipped' || progress.state === 'upcoming') return [];
  return [
    weeklyClass.upload && { label: 'Lesson content', done: progress.upload === 'done' },
    weeklyClass.journal && { label: 'Journal', done: progress.journaled },
    weeklyClass.revisions > 0 && { label: `Revised ${revisedOn.length} of ${weeklyClass.revisions}`, done: progress.revised },
  ].filter((item) => item !== false);
}
