import type { ClassDetails } from '../../../shared/weeklyClass';
import { weekdayNames } from '../../../shared/weekdayNames';

interface Props {
  details: ClassDetails;
  onChange: (details: ClassDetails) => void;
}

/** Everything you can fill in for a class. */
export function ClassFields({ details, onChange }: Props) {
  const set = (change: Partial<ClassDetails>) => onChange({ ...details, ...change });

  return (
    <>
      <label>Name<input autoFocus value={details.name} onChange={(event) => set({ name: event.target.value })} /></label>
      <label>
        Program or teacher
        <input value={details.program ?? ''} onChange={(event) => set({ program: event.target.value })} />
      </label>
      <label>
        Day
        <select value={details.weekday} onChange={(event) => set({ weekday: Number(event.target.value) })}>
          {weekdayNames.map((name, index) => <option key={name} value={index + 1}>{name}</option>)}
        </select>
      </label>
      <div className="pair">
        <label>
          Starts at
          <input type="time" value={details.startsAt ?? ''} onChange={(event) => set({ startsAt: event.target.value || null })} />
        </label>
        <label>
          Ends at
          <input type="time" value={details.endsAt ?? ''} onChange={(event) => set({ endsAt: event.target.value || null })} />
        </label>
      </div>
      <label>
        First day
        <input type="date" value={details.startsOn} onChange={(event) => set({ startsOn: event.target.value })} />
      </label>
      <label className="check">
        <input type="checkbox" checked={details.upload} onChange={(event) => set({ upload: event.target.checked })} />
        Upload lesson content
      </label>
      <div className="pair">
        <label className="check">
          <input type="checkbox" checked={details.journal} onChange={(event) => set({ journal: event.target.checked })} />
          Journal
        </label>
        <label className="check">
          <input type="checkbox" checked={details.revise} onChange={(event) => set({ revise: event.target.checked })} />
          Revise
        </label>
      </div>
    </>
  );
}
