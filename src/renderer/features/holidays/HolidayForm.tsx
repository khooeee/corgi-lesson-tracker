import { useState } from 'react';
import type { Week } from '../../../shared/week';
import type { Save } from '../../save';

interface Props {
  week: Week;
  save: Save;
  onClose: () => void;
}

/** Skips every class in a range of days. Starts as the week on screen. */
export function HolidayForm({ week, save, onClose }: Props) {
  const [name, setName] = useState('');
  const [from, setFrom] = useState(week.monday);
  const [to, setTo] = useState(week.sunday);
  const valid = from !== '' && to !== '' && from <= to;

  return (
    <form
      className="card holiday-form"
      onSubmit={(event) => {
        event.preventDefault();
        void save(window.tracker.addHoliday({ name, from, to })).then(onClose);
      }}
    >
      <label>Name<input autoFocus placeholder="Holiday" value={name} onChange={(event) => setName(event.target.value)} /></label>
      <label>First day<input type="date" value={from} onChange={(event) => setFrom(event.target.value)} /></label>
      <label>Last day<input type="date" min={from} value={to} onChange={(event) => setTo(event.target.value)} /></label>
      <button className="primary" disabled={!valid}>Skip these days</button>
      <button type="button" className="plain" onClick={onClose}>Cancel</button>
    </form>
  );
}
