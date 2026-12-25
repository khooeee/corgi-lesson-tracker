import { useState } from 'react';
import type { PracticeDetails } from '../../../shared/practice';
import { practiceProblem } from '../../../shared/practiceProblem';
import type { Save } from '../../save';
import { PracticeFields } from './PracticeFields';

interface Props {
  today: string;
  save: Save;
  onClose: () => void;
}

/** Adds something to practice every day, beside the week. */
export function AddPracticePanel({ today, save, onClose }: Props) {
  const [details, setDetails] = useState<PracticeDetails>({ name: '', tracks: 'minutes', startsOn: today });
  const [saving, setSaving] = useState(false);
  const problem = practiceProblem(details);

  const add = async () => {
    setSaving(true);
    if (await save(window.tracker.addPractice(details))) onClose();
    else setSaving(false);
  };

  return (
    <aside aria-label="Add daily practice">
      <header>
        <div><h2>Add daily practice</h2></div>
        <button className="plain" aria-label="Close" onClick={onClose}>✕</button>
      </header>
      <form
        className="fields"
        onSubmit={(event) => {
          event.preventDefault();
          void add();
        }}
      >
        <PracticeFields details={details} onChange={setDetails}>
          <label>
            Track
            <select
              value={details.tracks}
              onChange={(event) => setDetails({ ...details, tracks: event.target.value as PracticeDetails['tracks'] })}
            >
              <option value="minutes">Minutes each day</option>
              <option value="tick">A tick each day</option>
            </select>
          </label>
        </PracticeFields>
        <p className="muted">It is expected every day, holidays included.</p>
        {details.name !== '' && problem && <p className="bad">{problem}</p>}
        <div className="actions">
          <button className="primary" disabled={saving || problem !== null}>Add daily practice</button>
          <button type="button" className="plain" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </aside>
  );
}
