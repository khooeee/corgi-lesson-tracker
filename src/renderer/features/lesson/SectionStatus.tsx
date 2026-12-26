import { formatDay } from '../../../shared/formatDay';
import type { Lesson } from '../../../shared/lesson';

export type Section = 'content' | 'journal' | 'revised';

interface Props {
  lesson: Lesson;
  section: Section;
}

/** Where one section of a lesson stands, in the class table and the side panel. Blank when the class doesn't need it. */
export function SectionStatus({ lesson: { weeklyClass, progress, revision, revisionFinished }, section }: Props) {
  if (progress.state === 'skipped') return null;
  // Nothing is owed before the class is held.
  const unmet = progress.state === 'upcoming' ? 'muted' : 'bad';

  if (section === 'content') {
    if (progress.upload === 'done') return <span className="ok">✓ Done</span>;
    if (progress.upload === 'missing') return <span className="bad">Missing</span>;
    if (progress.upload === 'later') return <span className="muted">Later</span>;
    return null;
  }

  if (section === 'journal') {
    if (!weeklyClass.journal) return null;
    return <span className={progress.journaled ? 'ok' : unmet}>{progress.journaled ? '✓ Done' : 'Not yet'}</span>;
  }

  if (!weeklyClass.revise) return null;
  if (revisionFinished) return <span className="ok">✓ Finished</span>;
  if (!revision) return <span className="muted">Later</span>;
  if (revision.ready) return <span className="ok">Ready today</span>;
  return <span className="muted">Next {formatDay(revision.next)}</span>;
}
