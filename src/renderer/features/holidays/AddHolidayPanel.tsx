import { useState } from 'react';
import type { Week } from '../../../shared/week';
import type { Save } from '../../save';

interface Props {
  week: Week;
  save: Save;
  onClose: () => void;
}

/** Skips every class in a range of days, beside the week. Starts as the week on screen. */
export function AddHolidayPanel({ week, save, onClose }: Props) {
  const [name, setName] = useState('');
  const [from, setFrom] = useState(week.monday);
  const [to, setTo] = useState(week.sunday);
  const [saving, setSaving] = useState(false);
  const valid = from !== '' && to !== '' && from <= to;

  const add = async () => {
    setSaving(true);
    if (await save(window.tracker.addHoliday({ name, from, to }))) onClose();
    else setSaving(false);
  };

  return (
    <aside aria-label="Add holiday">
      <header>
        <div><h2>Add holiday</h2></div>
        <button className="plain" aria-label="Close" onClick={onClose}>✕</button>
      </header>
      <form
        className="fields"
        onSubmit={(event) => {
          event.preventDefault();
          void add();
        }}
      >
        <label>Name<input autoFocus placeholder="Holiday" value={name} onChange={(event) => setName(event.target.value)} /></label>
        <div className="pair">
          <label>First day<input type="date" value={from} onChange={(event) => setFrom(event.target.value)} /></label>
          <label>Last day<input type="date" min={from} value={to} onChange={(event) => setTo(event.target.value)} /></label>
        </div>
        <p className="muted">No classes on these days. Daily practice still counts.</p>
        <div className="actions">
          <button className="primary" disabled={saving || !valid}>Add holiday</button>
          <button type="button" className="plain" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </aside>
  );
}
