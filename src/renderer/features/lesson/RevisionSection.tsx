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
      {canRevise && (
        <button className={revisedToday ? 'link' : 'primary'} onClick={onRevise}>
          {revisedToday ? 'Log an earlier day' : 'Revise'}
        </button>
      )}
      {history.length > 0 && (
        <ul className="revision-days">
          {history.map((entry) => (
            <RevisionDay key={entry.day} lesson={lesson} entry={entry} save={save} />
          ))}
        </ul>
      )}
      {weeklyClass.revise && !skip && date <= today && (
        <footer className="revision-finish">
          <button
            className={revision?.suggestFinish ? 'primary' : ''}
            aria-describedby={revisionFinished ? undefined : 'finish-revising-note'}
            onClick={() => void save(window.tracker.setRevisionFinished(lesson, !revisionFinished))}
          >
            {revisionFinished ? 'Resume revising' : 'Finish revising'}
          </button>
          {!revisionFinished && (
            <div id="finish-revising-note" className="muted">
              <p className={revision?.suggestFinish ? 'finish-hint' : undefined}>
                {revision?.suggestFinish
                  ? 'You rated this lesson Good or Easy twice in a row, at least 14 days apart. Ready to finish?'
                  : 'Consider finishing after two Good or Easy ratings in a row, at least 14 days apart.'}
              </p>
              <p>Finishing stops suggestions for this lesson. You can resume anytime.</p>
              <p>
                First revise the day after class. <strong>Hard</strong> means try again the next day. <strong>Good</strong> doubles
                the number of days you waited and <strong>Easy</strong> quadruples it, up to 60 days.
              </p>
            </div>
          )}
        </footer>
      )}
    </SectionCard>
  );
}
