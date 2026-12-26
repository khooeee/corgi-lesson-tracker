import { useState } from 'react';
import { contentSummary } from '../../../shared/contentSummary';
import { formatDay } from '../../../shared/formatDay';
import { ratings, type Lesson, type Rating } from '../../../shared/lesson';
import type { RevisionEntry } from '../../../shared/revisionHistory';
import type { Save } from '../../save';
import { PartFields } from './PartFields';

interface Props {
  lesson: Lesson;
  entry: RevisionEntry;
  save: Save;
}

/** One revised day. Its notes, files and links show until it is clicked to fold them away. */
export function RevisionDay({ lesson, entry: { day, rating, draft }, save }: Props) {
  const [open, setOpen] = useState(true);
  const label = draft ? 'Draft' : 'Unrated';

  return (
    <li>
      <div className="revision-day">
        <button className="link" aria-expanded={open} onClick={() => setOpen(!open)}>
          <span aria-hidden="true">{open ? '▾' : '▸'}</span> {formatDay(day)}
        </button>
        <span className="spacer" />
        {lesson.revision ? (
          <select
            aria-label={`Rating for ${formatDay(day)}`}
            value={rating ?? ''}
            onChange={(event) => void save(window.tracker.rateRevision(lesson, day, event.target.value as Rating))}
          >
            {!rating && <option disabled value="">{label}</option>}
            {ratings.map((choice) => <option key={choice}>{choice}</option>)}
          </select>
        ) : <strong>{rating ?? label}</strong>}
        <button
          className="plain"
          aria-label={`Remove ${formatDay(day)}`}
          onClick={() => void save(window.tracker.removeRevision(lesson, day))}
        >
          ✕
        </button>
      </div>
      {!open && <small>{contentSummary(lesson, day)}</small>}
      {open && (
        <section>
          <PartFields lesson={lesson} part={day} save={save} />
        </section>
      )}
    </li>
  );
}
