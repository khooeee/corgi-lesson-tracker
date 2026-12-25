import { formatDay } from './formatDay.ts';
import { isRevisedDay } from './isRevisedDay.ts';
import type { LessonPart } from './lesson.ts';
import { uploadLabel } from './uploadLabel.ts';

const labels = { ...uploadLabel, journal: 'Journal', other: 'Other files' };

/** What a part of a lesson is called in the app. */
export function partLabel(part: LessonPart): string {
  return isRevisedDay(part) ? `Revised ${formatDay(part)}` : labels[part];
}
