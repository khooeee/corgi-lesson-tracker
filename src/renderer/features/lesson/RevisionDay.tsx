import { contentSummary } from '../../../shared/contentSummary';
import { formatDay } from '../../../shared/formatDay';
import type { Lesson, RevisedDay } from '../../../shared/lesson';
import type { Save } from '../../save';
import { PartFields } from './PartFields';

interface Props {
  lesson: Lesson;
  day: RevisedDay;
  open: boolean;
  onToggle: () => void;
  save: Save;
}

/** One day he revised. Click it to see or add its notes, files and links. */
export function RevisionDay({ lesson, day, open, onToggle, save }: Props) {
  return (
    <li>
      <div className="revision-day">
        <button className="link" aria-expanded={open} onClick={onToggle}>
          <span aria-hidden="true">{open ? '▾' : '▸'}</span> {formatDay(day)}
        </button>
        {day > lesson.dueBy && <span className="bad">Late</span>}
        {!open && <small>{contentSummary(lesson, day)}</small>}
        <span className="spacer" />
        <button
          className="plain"
          aria-label={`Remove ${formatDay(day)}`}
          onClick={() => void save(window.tracker.removeRevision(lesson, day))}
        >
          ✕
        </button>
      </div>
      {open && (
        <section>
          <PartFields lesson={lesson} part={day} save={save} />
        </section>
      )}
    </li>
  );
}
