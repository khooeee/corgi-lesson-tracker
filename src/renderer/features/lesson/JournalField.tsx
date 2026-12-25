import type { Lesson } from '../../../shared/lesson';
import type { Save } from '../../save';
import { useAutosave } from '../../useAutosave';

export function JournalField({ lesson, save }: { lesson: Lesson; save: Save }) {
  const { draft, setDraft, flush } = useAutosave(lesson.journal, (text) => {
    void save(window.tracker.saveJournal(lesson, text));
  });
  return (
    <textarea
      aria-label="Journal"
      placeholder="Type what he journaled, or add his page below."
      rows={5}
      value={draft}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={flush}
    />
  );
}
