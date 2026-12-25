import { formatDay } from '../../../shared/formatDay';
import type { Practice, PracticeDay } from '../../../shared/practice';
import type { Save } from '../../save';

/** Whether a practice was done on one day. */
export function TickField({ practice, day, save }: { practice: Practice; day: PracticeDay; save: Save }) {
  return (
    <label className="tick">
      <input
        type="checkbox"
        aria-label={`${practice.name}, ${formatDay(day.date)}`}
        disabled={day.state === 'upcoming'}
        checked={day.amount !== null}
        onChange={(event) => void save(window.tracker.setPracticeDay(practice.id, day.date, event.target.checked ? 1 : null))}
      />
    </label>
  );
}
