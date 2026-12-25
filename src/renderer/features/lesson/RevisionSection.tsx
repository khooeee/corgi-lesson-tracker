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
  const [otherDay, setOtherDay] = useState('');
  const firstDay = addDays(lesson.date, 1);
  const add = (date: string) => save(window.tracker.addRevision(lesson, date));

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
          <button disabled={lesson.revisedOn.includes(today)} onClick={() => void add(today)}>Revised today</button>
          <input
            type="date"
            aria-label="Another day he revised"
            min={firstDay}
            max={today}
            value={otherDay}
            onChange={(event) => setOtherDay(event.target.value)}
          />
          <button disabled={!otherDay} onClick={() => void add(otherDay).then(() => setOtherDay(''))}>Add day</button>
        </div>
      )}
    </section>
  );
}
