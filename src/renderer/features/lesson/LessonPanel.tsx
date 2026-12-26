import { useState } from 'react';
import { formatClassTime } from '../../../shared/formatClassTime';
import { formatDay } from '../../../shared/formatDay';
import { hasContent } from '../../../shared/hasContent';
import type { Lesson } from '../../../shared/lesson';
import { SidePanel } from '../../panel/SidePanel';
import type { Save } from '../../save';
import { PartSection } from './PartSection';
import { RevisionSection } from './RevisionSection';
import { StatusBadge } from './StatusBadge';

interface Props {
  lesson: Lesson;
  today: string;
  onRevise: () => void;
  save: Save;
  onEditClass: () => void;
  onClose: () => void;
}

/** Everything about one lesson, beside the week. */
export function LessonPanel({ lesson, today, onRevise, save, onEditClass, onClose }: Props) {
  const { weeklyClass, skip, progress, revisions } = lesson;

  const revision = (weeklyClass.revise || revisions.length > 0) && (
    <RevisionSection lesson={lesson} today={today} save={save} onRevise={onRevise} />
  );
  // Keep the section in place when finishing, resuming or changing a rating.
  const [revisionFirst] = useState(lesson.revision?.ready || revisions.at(-1)?.day === today);

  return (
    <SidePanel
      title={weeklyClass.name}
      subtitle={[formatDay(lesson.date), formatClassTime(weeklyClass)].filter(Boolean).join(' · ')}
      badge={<StatusBadge lesson={lesson} />}
      onClose={onClose}
    >
      <div className="actions">
        {lesson.markedDone && (
          <button onClick={() => void save(window.tracker.setMarkedDone(lesson, false))}>Undo</button>
        )}
        {skip?.by !== 'holiday' && (
          <button onClick={() => void save(window.tracker.setSkipped(lesson, !skip))}>
            {skip ? 'Don’t skip this class' : 'Skip this class'}
          </button>
        )}
        <button className="at-end" onClick={onEditClass}>Edit class</button>
      </div>

      {/* What was saved before a class stopped needing it still shows. */}
      {revisionFirst && revision}
      {(weeklyClass.upload || hasContent(lesson, 'content')) && <PartSection lesson={lesson} part="content" save={save} />}
      {(weeklyClass.journal || progress.journaled) && <PartSection lesson={lesson} part="journal" save={save} />}
      {!revisionFirst && revision}
    </SidePanel>
  );
}
