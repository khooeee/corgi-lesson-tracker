import { hasDayToAdd } from '../../../shared/hasDayToAdd';
import type { Lesson } from '../../../shared/lesson';
import { revisionHistory } from '../../../shared/revisionHistory';
import type { Save } from '../../save';
import { RevisionDay } from './RevisionDay';
import { SectionCard } from './SectionCard';

interface Props {
  lesson: Lesson;
  today: string;
  save: Save;
  onRevise: () => void;
}

/** Finishing pauses suggestions for this lesson alone. Its history stays available. */
export function RevisionSection({ lesson, today, save, onRevise }: Props) {
  const { revision, revisions, revisionFinished, weeklyClass, skip, date } = lesson;
  const history = revisionHistory(lesson);
  if (!weeklyClass.revise && !history.length) return null;

  const canRevise = revision && hasDayToAdd(lesson, today);
  const revisedToday = revisions.at(-1)?.day === today;

  return (
    <SectionCard title="Revision" lesson={lesson} section="revised">
      {revision?.suggestFinish && (
        <p className="finish-hint">You remembered this twice, at least two weeks apart. Ready to finish?</p>
      )}
      {weeklyClass.revise && !skip && date <= today && (
        <div className="actions">
          {canRevise && !revisedToday && <button className="primary" onClick={onRevise}>Revise</button>}
          <button
            className={revision?.suggestFinish ? 'primary' : ''}
            onClick={() => void save(window.tracker.setRevisionFinished(lesson, !revisionFinished))}
          >
            {revisionFinished ? 'Resume revising' : 'Finish revising'}
          </button>
          {canRevise && revisedToday && <button className="link" onClick={onRevise}>Log an earlier day</button>}
        </div>
      )}
      {history.length > 0 && (
        <ul className="revision-days">
          {history.map((entry) => (
            <RevisionDay key={entry.day} lesson={lesson} entry={entry} save={save} />
          ))}
        </ul>
      )}
    </SectionCard>
  );
}
