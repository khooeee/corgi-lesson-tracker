import type { Lesson } from '../../../shared/lesson';
import { revisionsNeeded } from '../../../shared/revisionsNeeded';

interface Props {
  lesson: Lesson;
  section: 'content' | 'journal' | 'revised';
}

/** Where one section of a lesson stands, in the class table and the side panel. Blank when the class doesn't need it. */
export function SectionStatus({ lesson: { weeklyClass, progress, revisedOn }, section }: Props) {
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
  return (
    <span className={progress.revised ? 'ok' : unmet}>
      {progress.revised && '✓ '}{revisedOn.length} of {revisionsNeeded}
    </span>
  );
}
