import { addDays } from './addDays.ts';
import type { Lesson, LessonProgress, LessonRecord } from './lesson.ts';
import { revisionsNeeded } from './revisionsNeeded.ts';
import type { WeeklyClass } from './weeklyClass.ts';

/** Works out where a lesson stands from what was saved for it. */
export function buildLesson(weeklyClass: WeeklyClass, date: string, record: LessonRecord, today: string): Lesson {
  const dueBy = addDays(date, 6);
  const { journal, revise, upload: needed } = weeklyClass;

  const journaled = record.journal.trim() !== '' || record.files.some((file) => file.kind === 'journal');
  const revised = record.revisedOn.length >= revisionsNeeded;

  let upload: LessonProgress['upload'] = 'none';
  if (needed) {
    if (record.files.some((file) => file.kind === needed.kind)) upload = 'done';
    else upload = today >= addDays(date, needed.readyAfterDays) ? 'missing' : 'later';
  }

  let state: LessonProgress['state'] = 'open';
  if (record.skip) state = 'skipped';
  else if (!journal && !revise && !needed) state = 'none';
  else if ((journaled || !journal) && (revised || !revise) && (upload === 'none' || upload === 'done')) state = 'done';
  else if (today < date) state = 'upcoming';
  else if (today > dueBy) state = 'late';

  return { ...record, classId: weeklyClass.id, date, weeklyClass, dueBy, progress: { journaled, revised, upload, state } };
}
