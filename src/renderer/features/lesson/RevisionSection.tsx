import { useState } from 'react';
import { count } from '../../../shared/count';
import { formatDay } from '../../../shared/formatDay';
import type { Lesson, RevisedDay } from '../../../shared/lesson';
import type { Save } from '../../save';
import { AddRevisionDay } from './AddRevisionDay';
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
  // One at a time, so the panel stays short.
  const [openDay, setOpenDay] = useState<RevisedDay | null>(null);
  const { revisions } = lesson.weeklyClass;

  const add = async (added: RevisedDay) => {
    if (await save(window.tracker.addRevision(lesson, added))) setOpenDay(added);
  };

  return (
    <SectionCard title="Revised" status={<SectionStatus lesson={lesson} section="revised" />}>
      {revisions > 0 && <p className="muted">{count(revisions, 'day', 'different days')}, by {formatDay(lesson.dueBy)}.</p>}
      {lesson.revisedOn.length > 0 && (
        <ul className="revision-days">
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
      <AddRevisionDay lesson={lesson} today={today} onAdd={add} />
    </SectionCard>
  );
}
