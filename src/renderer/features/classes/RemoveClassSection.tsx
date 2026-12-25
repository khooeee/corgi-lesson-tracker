import { useState } from 'react';
import type { Save } from '../../save';
import { StartingWeekField } from './StartingWeekField';

interface Props {
  classId: string;
  /** The week on screen. */
  monday: string;
  save: Save;
  onRemoved: () => void;
}

/** Takes a class off the timetable from some week on. Asks for the week first, so one click can't remove it. */
export function RemoveClassSection({ classId, monday, save, onRemoved }: Props) {
  const [asking, setAsking] = useState(false);
  const [from, setFrom] = useState(monday);

  if (!asking) return <button onClick={() => setAsking(true)}>Remove class…</button>;

  return (
    <form
      className="fields"
      onSubmit={(event) => {
        event.preventDefault();
        void save(window.tracker.removeClass(classId, from)).then((saved) => saved && onRemoved());
      }}
    >
      <h3>Remove class</h3>
      <StartingWeekField monday={monday} value={from} onChange={setFrom} />
      <p className="muted">Earlier weeks keep the class and his work.</p>
      <div className="actions">
        <button className="primary">Remove</button>
        <button type="button" className="plain" onClick={() => setAsking(false)}>Cancel</button>
      </div>
    </form>
  );
}
