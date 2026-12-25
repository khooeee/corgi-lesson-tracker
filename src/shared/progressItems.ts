import type { Lesson } from './lesson.ts';
import { partLabel } from './partLabel.ts';

export interface ProgressItem {
  label: string;
  done: boolean;
}

/** Everything a lesson needs and whether each is done. Empty before the class is held, when skipped, or when it needs nothing. */
export function progressItems({ weeklyClass, progress, revisedOn }: Lesson): ProgressItem[] {
  if (progress.state === 'none' || progress.state === 'skipped' || progress.state === 'upcoming') return [];
  return [
    weeklyClass.upload && { label: partLabel('content'), done: progress.upload === 'done' },
    weeklyClass.journal && { label: partLabel('journal'), done: progress.journaled },
    weeklyClass.revisions > 0 && { label: `Revised ${revisedOn.length} of ${weeklyClass.revisions}`, done: progress.revised },
  ].filter((item) => item !== false);
}
