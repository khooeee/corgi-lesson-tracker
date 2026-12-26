import { hasContent } from '../../../shared/hasContent';
import type { Lesson, LessonPart } from '../../../shared/lesson';
import { partLabel } from '../../../shared/partLabel';
import type { Save } from '../../save';

/** Check against the original lesson first. Older revision notes are available on demand. */
export function RevisionMaterials({ lesson, save }: { lesson: Lesson; save: Save }) {
  const parts: LessonPart[] = ['content', 'journal', ...lesson.revisions.map(({ day }) => day).reverse()];
  const available = parts.filter((part) => hasContent(lesson, part));

  return (
    <section className="card revision-materials">
      <h3>Lesson</h3>
      {!available.length && <p className="muted">No lesson materials saved yet.</p>}
      {available.map((part) => (
        <details key={part} open={part === 'content' || part === 'journal'}>
          <summary>{partLabel(part)}</summary>
          {lesson.notes[part] && <p>{lesson.notes[part]}</p>}
          {lesson.files.filter((file) => file.part === part).map((file) => (
            <button key={file.id} className="link" onClick={() => void save(window.tracker.openFile(file.id))}>
              {file.name}
            </button>
          ))}
        </details>
      ))}
    </section>
  );
}
