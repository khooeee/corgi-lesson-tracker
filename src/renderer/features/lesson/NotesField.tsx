import type { Lesson, LessonPart } from '../../../shared/lesson';
import { partLabel } from '../../../shared/partLabel';
import type { Save } from '../../save';
import { useAutosave } from '../../useAutosave';
import { notesHint } from './notesHint';

interface Props {
  lesson: Lesson;
  part: LessonPart;
  save: Save;
}

/** What was typed for one part of a lesson. */
export function NotesField({ lesson, part, save }: Props) {
  const { draft, setDraft, flush } = useAutosave(lesson.notes[part] ?? '', (text) => {
    void save(window.tracker.saveNotes(lesson, part, text));
  });
  return (
    <textarea
      aria-label={`${partLabel(part)} notes`}
      placeholder={notesHint(part)}
      rows={3}
      value={draft}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={flush}
    />
  );
}
