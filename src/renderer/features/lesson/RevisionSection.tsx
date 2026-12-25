import { useState } from 'react';
import { addDays } from '../../../shared/addDays';
import { formatDay } from '../../../shared/formatDay';
import type { Lesson } from '../../../shared/lesson';
import { revisionsNeeded } from '../../../shared/revisionsNeeded';
import type { Save } from '../../save';

interface Props {
  lesson: Lesson;
  today: string;
  save: Save;
}

/** The days he revised this lesson. Each day counts once, and the lesson's own day doesn't count. */
export function RevisionSection({ lesson, today, save }: Props) {
  /** Null until a day is picked, so the field follows today. */
  const [pickedDay, setPickedDay] = useState<string | null>(null);
  const day = pickedDay ?? today;
  const firstDay = addDays(lesson.date, 1);

  return (
    <section>
      <h3>Revised</h3>
      <p className="muted">{revisionsNeeded} different days, by {formatDay(lesson.dueBy)}.</p>
      {lesson.revisedOn.length > 0 && (
        <ul className="items">
          {lesson.revisedOn.map((date) => (
            <li key={date}>
              <span>{formatDay(date)}{date > lesson.dueBy && <span className="bad"> · Late</span>}</span>
              <button
                className="plain"
                aria-label={`Remove ${formatDay(date)}`}
                onClick={() => void save(window.tracker.removeRevision(lesson, date))}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
      {today < firstDay ? (
        <p className="muted">Revising counts from {formatDay(firstDay)}.</p>
      ) : (
        <div className="actions">
          <input
            type="date"
            aria-label="Day he revised"
            min={firstDay}
            max={today}
            value={day}
            onChange={(event) => setPickedDay(event.target.value)}
          />
          <button
            disabled={!day || lesson.revisedOn.includes(day)}
            onClick={() => void save(window.tracker.addRevision(lesson, day)).then(() => setPickedDay(null))}
          >
            Add day
          </button>
        </div>
      )}
    </section>
  );
}
