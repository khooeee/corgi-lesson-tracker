import type { Lesson } from './lesson.ts';
import type { RevisionChoice } from './week.ts';

/** Ready lessons first (Hard, then longest wait), followed by upcoming revisions in date order. */
function byPriority(a: RevisionChoice, b: RevisionChoice) {
  if (a.ready !== b.ready) return a.ready ? -1 : 1;
  if (a.ready) {
    const hardFirst = Number(b.last?.rating === 'Hard') - Number(a.last?.rating === 'Hard');
    if (hardFirst) return hardFirst;
  }
  return a.next.localeCompare(b.next);
}

/** Only the daily picks are limited to three, including revisions already done today. */
export function revisionSuggestions(lessons: Lesson[], today: string) {
  const unfinishedRevisions: RevisionChoice[] = [];
  let done = 0;
  for (const { classId, date, weeklyClass, revisions, revision } of lessons) {
    const last = revisions.at(-1);
    if (last?.day === today) done++;
    if (!revision) continue;
    unfinishedRevisions.push({ classId, date, name: weeklyClass.name, last, next: revision.next, ready: revision.ready });
  }
  unfinishedRevisions.sort(byPriority);
  const suggestions = unfinishedRevisions.slice(0, Math.max(0, 3 - done)).filter(({ ready }) => ready);
  return { suggestions, unfinishedRevisions };
}
