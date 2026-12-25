import type { LessonRecord } from '../shared/lesson.ts';

/** A lesson with nothing saved for it. */
export const emptyRecord: LessonRecord = { notes: {}, revisedOn: [], files: [], skip: null };
