import { addDays } from '../../../shared/addDays';
import { formatDay } from '../../../shared/formatDay';
import type { Week } from '../../../shared/week';
import { MenuButton } from '../../MenuButton';

interface Props {
  week: Week;
  onShowWeek: (monday: string | null) => void;
  onEmail: () => void;
  onAddClass: () => void;
  onAddPractice: () => void;
  onAddHoliday: () => void;
  onReminder: () => void;
}

export function WeekHeader({
  week,
  onShowWeek,
  onEmail,
  onAddClass,
  onAddPractice,
  onAddHoliday,
  onReminder,
}: Props) {
  const isCurrent = week.monday <= week.today && week.today <= week.sunday;
  const expected = week.lessons.filter(({ progress }) => progress.state !== 'skipped' && progress.state !== 'none');
  const done = expected.filter(({ progress }) => progress.state === 'done');

  return (
    <header className="week-header">
      <button aria-label="Previous week" onClick={() => onShowWeek(addDays(week.monday, -7))}>‹</button>
      <button aria-label="Next week" onClick={() => onShowWeek(addDays(week.monday, 7))}>›</button>
      <h1>{formatDay(week.monday)} – {formatDay(week.sunday)}</h1>
      {!isCurrent && <button onClick={() => onShowWeek(null)}>This week</button>}
      <span className="spacer" />
      {expected.length > 0 && <span className="muted">{done.length} of {expected.length} classes done</span>}
      {isCurrent && <button onClick={onEmail}>Email</button>}
      <MenuButton
        label="More"
        items={[
          { label: 'Add class', onSelect: onAddClass },
          { label: 'Add daily practice', onSelect: onAddPractice },
          { label: 'Add holiday', onSelect: onAddHoliday },
          { label: 'Set Daily Reminder', onSelect: onReminder },
        ]}
      />
    </header>
  );
}
