import type { Lesson } from './lesson.ts';
import { revisionPlan } from './revisionPlan.ts';
import type { RevisionChoice } from './week.ts';

const dailyLimit = 3;

interface RankedChoice {
  choice: RevisionChoice;
  order: number;
  next: string;
  ready: boolean;
  hard: boolean;
}

/** Ready lessons first (Hard, then longest wait), followed by upcoming revisions in date order. */
function byPriority(a: RankedChoice, b: RankedChoice) {
  if (a.ready !== b.ready) return a.ready ? -1 : 1;
  if (a.ready && a.hard !== b.hard) return a.hard ? -1 : 1;
  return a.next.localeCompare(b.next) || a.order - b.order;
}

/** Keep today's completed picks in place without changing the schedule in Do more revision. */
export function revisionSuggestions(lessons: Lesson[], today: string) {
  const unfinished: RankedChoice[] = [];
  const done: RankedChoice[] = [];
  let remaining = dailyLimit;
  for (const [order, lesson] of lessons.entries()) {
    const { classId, date, weeklyClass, revisions, revision } = lesson;
    const last = revisions.at(-1);
    const choice = { classId, date, name: weeklyClass.name, last, revision };
    if (revision) {
      unfinished.push({ choice, order, next: revision.next, ready: revision.ready, hard: last?.rating === 'Hard' });
    }
    if (last?.day === today) {
      remaining--;
      if (lesson.skip || !weeklyClass.revise) continue;
      // Rank the lesson as it was before today's rating, even if the learner then finished it.
      const { next } = revisionPlan(date, revisions.slice(0, -1));
      done.push({ choice, order, next, ready: next <= today, hard: revisions.at(-2)?.rating === 'Hard' });
    }
  }

  unfinished.sort(byPriority);
  const waiting = unfinished.slice(0, Math.max(0, remaining)).filter(({ ready }) => ready);
  const daily = [...done, ...waiting].sort(byPriority).slice(0, dailyLimit);
  return {
    suggestions: daily.map(({ choice }) => choice),
    unfinishedRevisions: unfinished.map(({ choice }) => choice),
  };
}
