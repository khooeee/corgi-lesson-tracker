import { count } from './count.ts';
import type { LessonPart, LessonRecord } from './lesson.ts';

/** What a part of a lesson has, such as "2 files · 1 link · notes". Empty when it has nothing. */
export function contentSummary({ notes, files }: Pick<LessonRecord, 'notes' | 'files'>, part: LessonPart): string {
  const added = files.filter((file) => file.part === part);
  const links = added.filter((file) => file.url).length;
  const copies = added.length - links;
  return [
    copies > 0 && count(copies, 'file', 'files'),
    links > 0 && count(links, 'link', 'links'),
    notes[part]?.trim() && 'notes',
  ]
    .filter(Boolean)
    .join(' · ');
}
