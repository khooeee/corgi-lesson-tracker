import { formatClassTime } from '../../../shared/formatClassTime';
import { formatDay } from '../../../shared/formatDay';
import { hasContent } from '../../../shared/hasContent';
import type { Lesson } from '../../../shared/lesson';
import { partLabel } from '../../../shared/partLabel';
import type { Save } from '../../save';
import { PartFields } from './PartFields';
import { RevisionSection } from './RevisionSection';
import { SectionCard } from './SectionCard';
import { SectionStatus } from './SectionStatus';
import { StatusBadge } from './StatusBadge';

interface Props {
  lesson: Lesson;
  today: string;
  save: Save;
  onEditClass: () => void;
  onClose: () => void;
}

/** Everything about one lesson, beside the week. */
export function LessonPanel({ lesson, today, save, onEditClass, onClose }: Props) {
  const { weeklyClass, skip, progress, revisedOn } = lesson;

  return (
    <aside aria-label={weeklyClass.name}>
      <header>
        <div>
          <h2>{weeklyClass.name}</h2>
          <span className="muted">{[formatDay(lesson.date), formatClassTime(weeklyClass)].filter(Boolean).join(' · ')}</span>
        </div>
        <StatusBadge lesson={lesson} />
        <button className="plain" aria-label="Close" onClick={onClose}>✕</button>
      </header>

      <div className="actions">
        {skip?.by !== 'holiday' && (
          <button onClick={() => void save(window.tracker.setSkipped(lesson, !skip))}>
            {skip ? 'Don’t skip this class' : 'Skip this class'}
          </button>
        )}
        <button className="at-end" onClick={onEditClass}>Edit class</button>
      </div>

      {/* What was saved before a class stopped needing it still shows. */}
      {(weeklyClass.upload || hasContent(lesson, 'content')) && (
        <SectionCard title={partLabel('content')} status={<SectionStatus lesson={lesson} section="content" />}>
          <PartFields lesson={lesson} part="content" save={save} />
        </SectionCard>
      )}

      {(weeklyClass.journal || progress.journaled) && (
        <SectionCard title={partLabel('journal')} status={<SectionStatus lesson={lesson} section="journal" />}>
          <PartFields lesson={lesson} part="journal" save={save} />
        </SectionCard>
      )}

      {(weeklyClass.revisions > 0 || revisedOn.length > 0) && <RevisionSection lesson={lesson} today={today} save={save} />}
    </aside>
  );
}
