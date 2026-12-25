import { formatDay } from '../../../shared/formatDay';
import type { PianoDay } from '../../../shared/week';
import type { Save } from '../../save';
import { useAutosave } from '../../useAutosave';

const labels = { before: '', practiced: '✓ Practiced', missed: 'Missed', today: 'Today', upcoming: '' };

export function PianoDayField({ day, save }: { day: PianoDay; save: Save }) {
  const { draft, setDraft, flush } = useAutosave(day.minutes === null ? '' : String(day.minutes), (text) => {
    void save(window.tracker.setPiano(day.date, text === '' ? null : Number(text)));
  });
  return (
    <label className={`piano-day ${day.state}`}>
      <span>{formatDay(day.date)}</span>
      <span className="minutes">
        <input
          type="number"
          min={0}
          max={1440}
          step={1}
          placeholder="–"
          disabled={day.state === 'upcoming'}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={flush}
        />
        min
      </span>
      <small>{labels[day.state]}</small>
    </label>
  );
}
