import { count } from '../../../shared/count';
import { formatWeek } from '../../../shared/formatWeek';
import type { Week } from '../../../shared/week';

interface Props {
  week: Week;
  onShowWeek: (monday: string) => void;
}

/** A button for each earlier week with classes to finish. The one for the week on screen is highlighted. */
export function UnfinishedWeeks({ week, onShowWeek }: Props) {
  if (week.unfinishedWeeks.length === 0) return null;
  return (
    <nav className="unfinished-weeks" aria-labelledby="unfinished-weeks">
      <span id="unfinished-weeks" className="muted">Unfinished weeks</span>
      {week.unfinishedWeeks.map(({ monday, unfinished }) => (
        <button key={monday} aria-current={monday === week.monday} onClick={() => onShowWeek(monday)}>
          {formatWeek(monday)} <small>· {count(unfinished, 'class', 'classes')}</small>
        </button>
      ))}
    </nav>
  );
}
