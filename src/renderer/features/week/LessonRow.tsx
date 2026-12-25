import { formatClassTime } from '../../../shared/formatClassTime';
import type { Lesson } from '../../../shared/lesson';
import { revisionsNeeded } from '../../../shared/revisionsNeeded';
import { uploadLabel } from '../../../shared/uploadLabel';
import { StatusBadge } from '../lesson/StatusBadge';

interface Props {
  lesson: Lesson;
  selected: boolean;
  onSelect: () => void;
}

export function LessonRow({ lesson, selected, onSelect }: Props) {
  const { weeklyClass, progress, revisedOn } = lesson;
  const skipped = progress.state === 'skipped';
  // Nothing is owed before the class is held.
  const unmet = progress.state === 'upcoming' ? 'muted' : 'bad';
  const uploadName = weeklyClass.upload ? uploadLabel[weeklyClass.upload.kind] : '';

  return (
    <tr className={`lesson ${progress.state} ${selected ? 'selected' : ''}`} onClick={onSelect}>
      <td className="time">{formatClassTime(weeklyClass) || '–'}</td>
      <td className="class">
        <button className="link" aria-pressed={selected}>{weeklyClass.name}</button>
        {weeklyClass.program && <small>{weeklyClass.program}</small>}
      </td>
      <td>
        {!skipped && progress.upload === 'done' && <span className="ok">✓ {uploadName}</span>}
        {!skipped && progress.upload === 'missing' && <span className="bad">{uploadName} missing</span>}
        {!skipped && progress.upload === 'later' && <span className="muted">{uploadName} later</span>}
      </td>
      <td>
        {!skipped && weeklyClass.journal && (
          <span className={progress.journaled ? 'ok' : unmet}>{progress.journaled ? '✓ Done' : 'Not yet'}</span>
        )}
      </td>
      <td>
        {!skipped && weeklyClass.revise && (
          <span className={progress.revised ? 'ok' : unmet}>
            {progress.revised && '✓ '}{revisedOn.length} of {revisionsNeeded}
          </span>
        )}
      </td>
      <td><StatusBadge lesson={lesson} /></td>
    </tr>
  );
}
