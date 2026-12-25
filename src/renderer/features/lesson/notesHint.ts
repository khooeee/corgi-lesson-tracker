import { isRevisedDay } from '../../../shared/isRevisedDay';
import type { LessonPart } from '../../../shared/lesson';

const hints = { content: 'What was the lesson about?', journal: 'What does the journal say?' };

/** What an empty notes box asks for, so the parts of a lesson don't look the same. */
export function notesHint(part: LessonPart): string {
  return isRevisedDay(part) ? 'What was revised?' : hints[part];
}
