import { useState } from 'react';
import type { Week } from '../../../shared/week';
import { PanelForm } from '../../panel/PanelForm';
import { SidePanel } from '../../panel/SidePanel';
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
  const valid = from !== '' && to !== '' && from <= to;

  return (
    <SidePanel title="Add holiday" onClose={onClose}>
      <PanelForm
        action="Add holiday"
        disabled={!valid}
        onSave={() => save(window.tracker.addHoliday({ name, from, to }))}
        onCancel={onClose}
      >
        <label>Name<input autoFocus placeholder="Holiday" value={name} onChange={(event) => setName(event.target.value)} /></label>
        <div className="pair">
          <label>First day<input type="date" value={from} onChange={(event) => setFrom(event.target.value)} /></label>
          <label>Last day<input type="date" min={from} value={to} onChange={(event) => setTo(event.target.value)} /></label>
        </div>
        <p className="muted">No classes on these days. Daily practice still counts.</p>
      </PanelForm>
    </SidePanel>
  );
}
