import { formatDay } from '../../../shared/formatDay';
import type { Lesson } from '../../../shared/lesson';
import { lessonKey } from '../../../shared/lessonKey';
import { uploadLabel } from '../../../shared/uploadLabel';
import type { Save } from '../../save';

interface Props {
  lessons: Lesson[];
  onSelect: (lesson: Lesson) => void;
  save: Save;
}

/** Every recording and summary that is out but not in the app yet, from any week. */
export function UploadList({ lessons, onSelect, save }: Props) {
  if (lessons.length === 0) return null;
  return (
    <section className="card uploads">
      <h2>Still to upload <span className="count">{lessons.length}</span></h2>
      <ul>
        {lessons.map((lesson) => {
          const kind = lesson.weeklyClass.upload?.kind ?? 'other';
          return (
            <li key={lessonKey(lesson)}>
              <button className="link" onClick={() => onSelect(lesson)}>{lesson.weeklyClass.name}</button>
              <span className="muted">{formatDay(lesson.date)}</span>
              <span className="spacer" />
              <button onClick={() => void save(window.tracker.addFiles(lesson, kind))}>
                Add {kind === 'summary' ? uploadLabel.summary : uploadLabel[kind].toLowerCase()}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
