import { addDays } from './addDays.ts';
import { hasContent } from './hasContent.ts';
import type { Lesson, LessonProgress, LessonRecord } from './lesson.ts';
import type { WeeklyClass } from './weeklyClass.ts';

/** Works out where a lesson stands from what was saved for it. */
export function buildLesson(weeklyClass: WeeklyClass, date: string, record: LessonRecord, today: string): Lesson {
  const dueBy = addDays(date, 6);
  const { journal, revisions, upload: needed } = weeklyClass;

  const journaled = hasContent(record, 'journal');
  const revised = record.revisedOn.length >= revisions;

  let upload: LessonProgress['upload'] = 'none';
  if (needed) {
    if (hasContent(record, 'content')) upload = 'done';
    else upload = today < date ? 'later' : 'missing';
  }

  // Revising has no deadline, so only these can make a lesson late.
  const dueDone = (journaled || !journal) && (upload === 'none' || upload === 'done');

  let state: LessonProgress['state'] = 'open';
  if (record.skip) state = 'skipped';
  else if (!journal && !revisions && !needed) state = 'none';
  else if (dueDone && revised) state = 'done';
  else if (today < date) state = 'upcoming';
  else if (!dueDone && today > dueBy) state = 'late';

  const markedDone = state === 'none' && date <= today ? record.markedDone : null;
  return { ...record, markedDone, classId: weeklyClass.id, date, weeklyClass, dueBy, progress: { journaled, revised, upload, state } };
}
