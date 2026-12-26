import { formatClassTime } from '../../../shared/formatClassTime';
import type { Lesson } from '../../../shared/lesson';
import type { Save } from '../../save';
import { SubjectSticker } from '../../storybook/SubjectSticker';
import { SectionStatus } from '../lesson/SectionStatus';
import { StatusBadge } from '../lesson/StatusBadge';

interface Props {
  lesson: Lesson;
  selected: boolean;
  onSelect: () => void;
  save: Save;
}

export function LessonRow({ lesson, selected, onSelect, save }: Props) {
  const { weeklyClass, progress } = lesson;

  return (
    <tr className={`lesson ${progress.state} ${selected ? 'selected' : ''}`} onClick={onSelect}>
      <td className="time">{formatClassTime(weeklyClass) || '–'}</td>
      <td className="class">
        <div className="subject">
          <SubjectSticker name={weeklyClass.name} />
          <div>
            <button className="link" aria-pressed={selected}>{weeklyClass.name}</button>
            {weeklyClass.program && <small>{weeklyClass.program}</small>}
          </div>
        </div>
      </td>
      <td><SectionStatus lesson={lesson} section="content" /></td>
      <td><SectionStatus lesson={lesson} section="journal" /></td>
      <td><SectionStatus lesson={lesson} section="revised" /></td>
      <td>
        {lesson.markedDone === false ? (
          <button
            className="mark-done"
            onClick={(event) => {
              event.stopPropagation();
              void save(window.tracker.setMarkedDone(lesson, true));
            }}
          >
            Mark done
          </button>
        ) : (
          <StatusBadge lesson={lesson} />
        )}
      </td>
    </tr>
  );
}
