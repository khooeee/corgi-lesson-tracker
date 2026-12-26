import { addDays } from './addDays.ts';
import { hasContent } from './hasContent.ts';
import type { Lesson, LessonProgress, LessonRecord } from './lesson.ts';
import { revisionPlan } from './revisionPlan.ts';
import type { WeeklyClass } from './weeklyClass.ts';

/** Works out where a lesson stands from what was saved for it. */
export function buildLesson(weeklyClass: WeeklyClass, date: string, record: LessonRecord, today: string): Lesson {
  const dueBy = addDays(date, 6);
  const { journal, revise, upload: needed } = weeklyClass;

  const journaled = hasContent(record, 'journal');
  const plan = revise && !record.skip && !record.revisionFinished && date <= today
    ? revisionPlan(date, record.revisions)
    : null;
  const revision = plan && { ...plan, ready: plan.next <= today };

  let upload: LessonProgress['upload'] = 'none';
  if (needed) {
    if (hasContent(record, 'content')) upload = 'done';
    else upload = today < date ? 'later' : 'missing';
  }

  // Revision is independent of weekly progress.
  const dueDone = (journaled || !journal) && (upload === 'none' || upload === 'done');

  let state: LessonProgress['state'] = 'open';
  if (record.skip) state = 'skipped';
  else if (!journal && !needed) state = 'none';
  else if (dueDone) state = 'done';
  else if (today < date) state = 'upcoming';
  else if (today > dueBy) state = 'late';

  const markedDone = state === 'none' && date <= today ? record.markedDone : null;
  return { ...record, markedDone, classId: weeklyClass.id, date, weeklyClass, dueBy, revision, progress: { journaled, upload, state } };
}
