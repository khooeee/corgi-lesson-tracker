import { formatClassTime } from '../../../shared/formatClassTime';
import { formatDay } from '../../../shared/formatDay';
import type { Lesson } from '../../../shared/lesson';
import { uploadLabel } from '../../../shared/uploadLabel';
import type { Save } from '../../save';
import { FileSection } from './FileSection';
import { JournalField } from './JournalField';
import { LinkForm } from './LinkForm';
import { RevisionSection } from './RevisionSection';
import { StatusBadge } from './StatusBadge';

interface Props {
  lesson: Lesson;
  today: string;
  save: Save;
  onEditClass: () => void;
  onClose: () => void;
}

/** Everything about one lesson, beside the week. */
export function LessonPanel({ lesson, today, save, onEditClass, onClose }: Props) {
  const { weeklyClass, skip, progress, revisedOn } = lesson;
  const upload = weeklyClass.upload;

  return (
    <aside aria-label={weeklyClass.name}>
      <header>
        <div>
          <h2>{weeklyClass.name}</h2>
          <span className="muted">{[formatDay(lesson.date), formatClassTime(weeklyClass)].filter(Boolean).join(' · ')}</span>
        </div>
        <StatusBadge lesson={lesson} />
        <button className="plain" aria-label="Close" onClick={onClose}>✕</button>
      </header>

      <div className="actions">
        {skip?.by !== 'holiday' && (
          <button onClick={() => void save(window.tracker.setSkipped(lesson, !skip))}>
            {skip ? 'Don’t skip this class' : 'Skip this class'}
          </button>
        )}
        <button className="at-end" onClick={onEditClass}>Edit class</button>
      </div>

      {upload && (
        <section>
          <h3>{uploadLabel[upload]}</h3>
          <FileSection lesson={lesson} kind={upload} addLabel="Add file" save={save} />
          <LinkForm lesson={lesson} kind={upload} save={save} />
        </section>
      )}

      {/* What was saved before a class stopped needing it still shows. */}
      {(weeklyClass.journal || progress.journaled) && (
        <section>
          <h3>Journal</h3>
          <JournalField lesson={lesson} save={save} />
          <FileSection lesson={lesson} kind="journal" addLabel="Add photo or PDF" save={save} />
        </section>
      )}

      {(weeklyClass.revise || revisedOn.length > 0) && <RevisionSection lesson={lesson} today={today} save={save} />}

      <section>
        <h3>Other files</h3>
        <FileSection lesson={lesson} kind="other" addLabel="Add file" save={save} />
      </section>
    </aside>
  );
}
