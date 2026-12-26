import { hasContent } from '../../../shared/hasContent';
import type { Lesson, LessonPart } from '../../../shared/lesson';
import { partLabel } from '../../../shared/partLabel';
import type { Save } from '../../save';

/** Check against the original lesson first. Older revision notes are available on demand. */
export function RevisionMaterials({ lesson, save }: { lesson: Lesson; save: Save }) {
  const parts: LessonPart[] = ['content', 'journal', ...lesson.revisions.map(({ day }) => day).reverse()];
  const available = parts.filter((part) => hasContent(lesson, part));
  if (!available.length) return <p>Check your answer against your class materials before rating yourself.</p>;

  return (
    <section className="card revision-materials">
      <h3>Check your answer</h3>
      {available.map((part, index) => (
        <details key={part} open={index === 0}>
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
