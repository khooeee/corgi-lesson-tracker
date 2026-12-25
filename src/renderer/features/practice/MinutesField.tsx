import { formatDay } from '../../../shared/formatDay';
import type { Practice, PracticeDay } from '../../../shared/practice';
import type { Save } from '../../save';
import { useAutosave } from '../../useAutosave';

/** The minutes of one day, which save themselves. */
export function MinutesField({ practice, day, save }: { practice: Practice; day: PracticeDay; save: Save }) {
  const { draft, setDraft, flush } = useAutosave(day.amount === null ? '' : String(day.amount), (text) => {
    void save(window.tracker.setPracticeDay(practice.id, day.date, text === '' ? null : Number(text)));
  });
  return (
    <label className="minutes">
      <input
        type="number"
        min={0}
        max={1440}
        step={1}
        placeholder="–"
        aria-label={`${practice.name}, ${formatDay(day.date)}, minutes`}
        disabled={day.state === 'upcoming'}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={flush}
      />
      <span>min</span>
    </label>
  );
}
