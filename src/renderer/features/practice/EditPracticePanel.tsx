import { useState } from 'react';
import { formatDay } from '../../../shared/formatDay';
import type { Practice, PracticeDetails } from '../../../shared/practice';
import { practiceProblem } from '../../../shared/practiceProblem';
import { PanelForm } from '../../panel/PanelForm';
import { RemoveSection } from '../../panel/RemoveSection';
import { SidePanel } from '../../panel/SidePanel';
import type { Save } from '../../save';
import { PracticeFields } from './PracticeFields';

interface Props {
  practice: Practice;
  today: string;
  save: Save;
  onClose: () => void;
}

/** Edits a practice, or removes it from today on, whichever week is on screen. */
export function EditPracticePanel({ practice, today, save, onClose }: Props) {
  const [details, setDetails] = useState<PracticeDetails>(practice);
  const { name, startsOn } = details;
  const problem = practiceProblem(details);

  return (
    <SidePanel title={`Edit ${practice.name}`} onClose={onClose}>
      <PanelForm
        action="Save"
        disabled={problem !== null}
        onSave={() => save(window.tracker.editPractice(practice.id, { name, startsOn }))}
        onCancel={onClose}
      >
        <PracticeFields details={details} onChange={setDetails}>
          <p className="muted">
            Tracks {practice.tracks === 'minutes' ? 'minutes' : 'a tick'} each day. To change that, remove it and add it again.
          </p>
        </PracticeFields>
        {problem && <p className="bad">{problem}</p>}
      </PanelForm>
      {practice.endsOn ? (
        <p className="muted">Removed. Its last day was {formatDay(practice.endsOn)}.</p>
      ) : (
        <RemoveSection
          what="practice"
          onRemove={() => save(window.tracker.removePractice(practice.id))}
          onRemoved={onClose}
        >
          {practice.startsOn < today
            ? 'It stops from today, and anything entered for today goes too. Earlier days keep it and what was entered.'
            : 'It has no days before today, so it goes completely, with anything entered for today.'}
        </RemoveSection>
      )}
    </SidePanel>
  );
}
