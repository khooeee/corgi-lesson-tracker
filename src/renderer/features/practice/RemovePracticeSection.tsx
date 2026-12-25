import { useState } from 'react';
import type { Practice } from '../../../shared/practice';
import type { Save } from '../../save';

interface Props {
  practice: Practice;
  today: string;
  save: Save;
  onRemoved: () => void;
}

/** Stops a practice from today on, whichever week is on screen. Asks first, so one click can't remove it. */
export function RemovePracticeSection({ practice, today, save, onRemoved }: Props) {
  const [asking, setAsking] = useState(false);

  if (!asking) return <button onClick={() => setAsking(true)}>Remove practice…</button>;

  return (
    <form
      className="fields"
      onSubmit={(event) => {
        event.preventDefault();
        void save(window.tracker.removePractice(practice.id)).then((saved) => saved && onRemoved());
      }}
    >
      <h3>Remove practice</h3>
      <p className="muted">
        {practice.startsOn < today
          ? 'It stops from today, and anything entered for today goes too. Earlier days keep it and what was entered.'
          : 'It has no days before today, so it goes completely, with anything entered for today.'}
      </p>
      <div className="actions">
        <button className="primary">Remove</button>
        <button type="button" className="plain" onClick={() => setAsking(false)}>Cancel</button>
      </div>
    </form>
  );
}
