import { useState } from 'react';
import { formatDay } from '../../../shared/formatDay';
import type { Save } from '../../save';

interface Props {
  classId: string;
  /** The week on screen, which is the first one without the class. */
  monday: string;
  save: Save;
  onRemoved: () => void;
}

/** Takes a class off the timetable from the week on screen on. Asks first, so one click can't remove it. */
export function RemoveClassSection({ classId, monday, save, onRemoved }: Props) {
  const [asking, setAsking] = useState(false);

  if (!asking) return <button onClick={() => setAsking(true)}>Remove class…</button>;

  return (
    <form
      className="fields"
      onSubmit={(event) => {
        event.preventDefault();
        void save(window.tracker.removeClass(classId, monday)).then((saved) => saved && onRemoved());
      }}
    >
      <h3>Remove class</h3>
      <p className="muted">
        Remove it from the week of {formatDay(monday)} on. Earlier weeks keep the class and its saved work.
      </p>
      <div className="actions">
        <button className="primary">Remove</button>
        <button type="button" className="plain" onClick={() => setAsking(false)}>Cancel</button>
      </div>
    </form>
  );
}
