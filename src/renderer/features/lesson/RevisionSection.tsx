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

/** The days this lesson was revised. Each day counts once, and the lesson's own day doesn't count. */
export function RevisionSection({ lesson, today, save }: Props) {
  const { revisions } = lesson.weeklyClass;

  const add = async (added: RevisedDay) => {
    await save(window.tracker.addRevision(lesson, added));
  };

  return (
    <SectionCard title="Revised" status={<SectionStatus lesson={lesson} section="revised" />}>
      {revisions > 0 && <p className="muted">{count(revisions, 'day', 'different days')}, by {formatDay(lesson.dueBy)}.</p>}
      {lesson.revisedOn.length > 0 && (
        <ul className="revision-days">
          {lesson.revisedOn.map((revised) => (
            <RevisionDay key={revised} lesson={lesson} day={revised} save={save} />
          ))}
        </ul>
      )}
      <AddRevisionDay lesson={lesson} today={today} onAdd={add} />
    </SectionCard>
  );
}
