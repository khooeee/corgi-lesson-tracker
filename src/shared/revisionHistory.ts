import { isRevisedDay } from './isRevisedDay.ts';
import type { LessonRecord, Revision } from './lesson.ts';

export type RevisionEntry = Revision & { draft?: boolean };

/** A date with saved work but no recorded revision is a draft. Only rated or legacy days affect scheduling. */
export function revisionHistory({ notes, files, revisions }: Pick<LessonRecord, 'notes' | 'files' | 'revisions'>) {
  const parts = [...Object.keys(notes), ...files.map(({ part }) => part)];
  const drafts = new Set(parts.filter(isRevisedDay));
  for (const { day } of revisions) drafts.delete(day);

  const entries: RevisionEntry[] = [...revisions];
  for (const day of drafts) entries.push({ day, rating: null, draft: true });
  return entries.sort((a, b) => b.day.localeCompare(a.day));
}
