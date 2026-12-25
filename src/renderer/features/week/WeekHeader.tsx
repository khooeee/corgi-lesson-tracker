import { addDays } from '../../../shared/addDays';
import { formatWeek } from '../../../shared/formatWeek';
import type { Week } from '../../../shared/week';
import type { Form } from '../../form';
import { MenuButton } from '../../MenuButton';
import { WeekWalk } from '../../storybook/WeekWalk';

interface Props {
  week: Week;
  onShowWeek: (monday: string | null) => void;
  onEmail: () => void;
  onOpenForm: (form: Form) => void;
}

export function WeekHeader({ week, onShowWeek, onEmail, onOpenForm }: Props) {
  const isCurrent = week.monday <= week.today && week.today <= week.sunday;

  return (
    <header className="week-header">
      <div className="week-tools">
        <button aria-label="Previous week" onClick={() => onShowWeek(addDays(week.monday, -7))}>‹</button>
        <button aria-label="Next week" onClick={() => onShowWeek(addDays(week.monday, 7))}>›</button>
        <h1>{formatWeek(week.monday)}</h1>
        <span className="spacer" />
        {isCurrent
          ? <button className="email-button" onClick={onEmail}>Email</button>
          : <button onClick={() => onShowWeek(null)}>This week</button>}
        <MenuButton
          label="More"
          items={[
            { label: 'Add class', onSelect: () => onOpenForm('addClass') },
            { label: 'Add daily practice', onSelect: () => onOpenForm('addPractice') },
            { label: 'Add holiday', onSelect: () => onOpenForm('addHoliday') },
            { label: 'Set daily reminder', onSelect: () => onOpenForm('reminder') },
          ]}
        />
      </div>
      <WeekWalk key={week.monday} week={week} />
    </header>
  );
}
