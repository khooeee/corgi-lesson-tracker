import { useState } from 'react';
import { addDays } from '../../../shared/addDays';
import { formatWeek } from '../../../shared/formatWeek';
import type { Week } from '../../../shared/week';
import { weekProgress } from '../../../shared/weekProgress';
import type { Form } from '../../form';
import { MenuButton } from '../../MenuButton';
import { discoveries } from '../../storybook/garden/discoveries';
import { GardenBook } from '../../storybook/garden/GardenBook';
import { WeekWalk } from '../../storybook/WeekWalk';

interface Props {
  week: Week;
  onShowWeek: (monday: string | null) => void;
  onOpenForm: (form: Form) => void;
}

export function WeekHeader({ week, onShowWeek, onOpenForm }: Props) {
  const [view, setView] = useState<'garden' | 'book' | null>(null);
  const isCurrent = week.monday <= week.today && week.today <= week.sunday;
  const { earned, walk } = discoveries(week.garden, week.monday);
  const { done, total } = weekProgress(week.lessons);
  const holiday = week.holidays.some(({ from, to }) => !total || (from <= week.today && week.today <= to));

  return (
    <header className="week-header">
      <div className="week-tools">
        <button aria-label="Previous week" onClick={() => onShowWeek(addDays(week.monday, -7))}>‹</button>
        <button aria-label="Next week" onClick={() => onShowWeek(addDays(week.monday, 7))}>›</button>
        <h1>{formatWeek(week.monday)}</h1>
        <span className="spacer" />
        {!isCurrent && <button onClick={() => onShowWeek(null)}>This week</button>}
        <button className="garden-link" title="My Garden" aria-label="My Garden" onClick={() => setView('garden')}>
          <span>My Garden</span>
        </button>
        <button
          className="book-link"
          title={walk.classes ? `My Storybook · ${walk.title}` : 'My Storybook'}
          aria-label="My Storybook"
          onClick={() => setView('book')}
        />
        <MenuButton
          label="More"
          items={[
            { label: 'Add class', onSelect: () => onOpenForm('addClass') },
            { label: 'Add daily practice', onSelect: () => onOpenForm('addPractice') },
            { label: 'Add holiday', onSelect: () => onOpenForm('addHoliday') },
          ]}
        />
      </div>
      <WeekWalk
        key={week.monday}
        done={done}
        total={total}
        holiday={holiday}
        discovery={walk}
        onRead={() => setView('book')}
      />
      {view && (
        <GardenBook
          initial={view}
          monday={week.monday}
          pages={earned}
          onClose={() => setView(null)}
          onVisit={(monday) => { setView(null); onShowWeek(monday); }}
        />
      )}
    </header>
  );
}
