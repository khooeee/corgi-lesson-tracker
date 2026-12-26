import type { Lesson } from './lesson.ts';

/** Three per day, including revisions already done today. Hard lessons come first, then the longest wait. */
export function revisionSuggestions(lessons: Lesson[], today: string): Lesson[] {
  const done = lessons.filter(({ revisions }) => revisions.at(-1)?.day === today).length;
  if (done >= 3) return [];

  const waiting = lessons.flatMap((lesson) => {
    if (!lesson.revision?.ready) return [];
    const hard = lesson.revisions.at(-1)?.rating === 'Hard';
    return [{ lesson, hard, next: lesson.revision.next }];
  });
  return waiting
    .sort((a, b) => Number(b.hard) - Number(a.hard) || a.next.localeCompare(b.next))
    .slice(0, 3 - done)
    .map(({ lesson }) => lesson);
}
