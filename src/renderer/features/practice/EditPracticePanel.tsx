import { useState } from 'react';
import { formatDay } from '../../../shared/formatDay';
import type { Practice, PracticeDetails } from '../../../shared/practice';
import { practiceProblem } from '../../../shared/practiceProblem';
import type { Save } from '../../save';
import { PracticeFields } from './PracticeFields';
import { RemovePracticeSection } from './RemovePracticeSection';

interface Props {
  practice: Practice;
  today: string;
  save: Save;
  onClose: () => void;
}

/** Edits or removes a practice, beside the week. */
export function EditPracticePanel({ practice, today, save, onClose }: Props) {
  const [details, setDetails] = useState<PracticeDetails>(practice);
  const [saving, setSaving] = useState(false);
  const problem = practiceProblem(details);

  const submit = async () => {
    setSaving(true);
    const { name, startsOn } = details;
    if (await save(window.tracker.editPractice(practice.id, { name, startsOn }))) onClose();
    else setSaving(false);
  };

  return (
    <aside aria-label={`Edit ${practice.name}`}>
      <header>
        <div><h2>Edit {practice.name}</h2></div>
        <button className="plain" aria-label="Close" onClick={onClose}>✕</button>
      </header>
      <form
        className="fields"
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        <PracticeFields details={details} onChange={setDetails}>
          <p className="muted">
            Tracks {practice.tracks === 'minutes' ? 'minutes' : 'a tick'} each day. To change that, remove it and add it again.
          </p>
        </PracticeFields>
        {problem && <p className="bad">{problem}</p>}
        <div className="actions">
          <button className="primary" disabled={saving || problem !== null}>Save</button>
          <button type="button" className="plain" onClick={onClose}>Cancel</button>
        </div>
      </form>
      {practice.endsOn ? (
        <p className="muted">Removed. Its last day was {formatDay(practice.endsOn)}.</p>
      ) : (
        <RemovePracticeSection practice={practice} today={today} save={save} onRemoved={onClose} />
      )}
    </aside>
  );
}
