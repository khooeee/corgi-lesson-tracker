import { formatDay } from '../../../shared/formatDay';
import type { Holiday } from '../../../shared/week';
import type { Save } from '../../save';

export function HolidayList({ holidays, save }: { holidays: Holiday[]; save: Save }) {
  return holidays.map((holiday) => (
    <p className="holiday" key={holiday.id}>
      <strong>{holiday.name}</strong>
      <span>
        {formatDay(holiday.from)}{holiday.to !== holiday.from && ` – ${formatDay(holiday.to)}`} · No classes. Daily practice still counts.
      </span>
      <span className="spacer" />
      <button className="plain" onClick={() => void save(window.tracker.removeHoliday(holiday.id))}>Remove</button>
    </p>
  ));
}
