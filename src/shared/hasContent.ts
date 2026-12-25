import type { LessonPart, LessonRecord } from './lesson.ts';

/** Whether a part of a lesson has notes, a file or a link. Any one of them counts as having done it. */
export function hasContent({ notes, files }: Pick<LessonRecord, 'notes' | 'files'>, part: LessonPart): boolean {
  return Boolean(notes[part]?.trim()) || files.some((file) => file.part === part);
}
