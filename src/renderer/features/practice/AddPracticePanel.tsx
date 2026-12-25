import { useState } from 'react';
import type { PracticeDetails } from '../../../shared/practice';
import { practiceProblem } from '../../../shared/practiceProblem';
import { PanelForm } from '../../panel/PanelForm';
import { SidePanel } from '../../panel/SidePanel';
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
  const problem = practiceProblem(details);

  return (
    <SidePanel title="Add daily practice" onClose={onClose}>
      <PanelForm
        action="Add daily practice"
        disabled={problem !== null}
        onSave={() => save(window.tracker.addPractice(details))}
        onCancel={onClose}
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
      </PanelForm>
    </SidePanel>
  );
}
