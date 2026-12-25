import { addDays } from '../../../shared/addDays';
import { formatDay } from '../../../shared/formatDay';

interface Props {
  /** The Monday of the week on screen, which is the earliest choice. */
  monday: string;
  value: string;
  onChange: (monday: string) => void;
}

const WEEKS = 12;

/** Picks the week a change starts in. For one further away, open that week first. */
export function StartingWeekField({ monday, value, onChange }: Props) {
  const mondays = Array.from({ length: WEEKS }, (_, index) => addDays(monday, index * 7));
  return (
    <label>
      Apply changes starting week
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {mondays.map((day) => <option key={day} value={day}>Week of {formatDay(day)}</option>)}
      </select>
    </label>
  );
}
