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
  const { weeklyClass, skip, progress } = lesson;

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
      {lesson.markedDone === false && !weeklyClass.revise && (
        <button className="primary" onClick={() => void save(window.tracker.setMarkedDone(lesson, true))}>
          Mark done
        </button>
      )}

      {/* What was saved before a class stopped needing it still shows. */}
      {(weeklyClass.upload || hasContent(lesson, 'content')) && <PartSection lesson={lesson} part="content" save={save} />}
      {(weeklyClass.journal || progress.journaled) && <PartSection lesson={lesson} part="journal" save={save} />}
      <RevisionSection lesson={lesson} today={today} save={save} onRevise={onRevise} />
    </SidePanel>
  );
}
