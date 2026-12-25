import { formatClassTime } from '../../../shared/formatClassTime';
import type { Lesson } from '../../../shared/lesson';
import { SubjectSticker } from '../../storybook/SubjectSticker';
import { SectionStatus } from '../lesson/SectionStatus';
import { StatusBadge } from '../lesson/StatusBadge';

interface Props {
  lesson: Lesson;
  selected: boolean;
  onSelect: () => void;
}

export function LessonRow({ lesson, selected, onSelect }: Props) {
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
      <td><StatusBadge lesson={lesson} /></td>
    </tr>
  );
}
