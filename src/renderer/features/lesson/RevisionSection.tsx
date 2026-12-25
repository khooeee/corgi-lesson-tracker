import { useState } from 'react';
import { addDays } from '../../../shared/addDays';
import { count } from '../../../shared/count';
import { formatDay } from '../../../shared/formatDay';
import type { Lesson, RevisedDay } from '../../../shared/lesson';
import type { Save } from '../../save';
import { RevisionDay } from './RevisionDay';
import { SectionCard } from './SectionCard';
import { SectionStatus } from './SectionStatus';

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
  // One at a time, so the panel stays short.
  const [openDay, setOpenDay] = useState<RevisedDay | null>(null);
  const { revisions } = lesson.weeklyClass;
  const firstDay = addDays(lesson.date, 1);

  const add = async (added: RevisedDay) => {
    if (await save(window.tracker.addRevision(lesson, added))) setOpenDay(added);
    setPickedDay(null);
  };

  return (
    <SectionCard title="Revised" status={<SectionStatus lesson={lesson} section="revised" />}>
      {revisions > 0 && <p className="muted">{count(revisions, 'day', 'different days')}, by {formatDay(lesson.dueBy)}.</p>}
      {lesson.revisedOn.length > 0 && (
        <ul>
          {lesson.revisedOn.map((revised) => (
            <RevisionDay
              key={revised}
              lesson={lesson}
              day={revised}
              open={revised === openDay}
              onToggle={() => setOpenDay(revised === openDay ? null : revised)}
              save={save}
            />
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
            disabled={!day || lesson.revisedOn.some((revised) => revised === day)}
            onClick={() => void add(day as RevisedDay)}
          >
            Add day
          </button>
        </div>
      )}
    </SectionCard>
  );
}
