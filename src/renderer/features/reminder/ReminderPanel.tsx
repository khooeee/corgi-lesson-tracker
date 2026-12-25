import { useEffect, useState } from 'react';
import type { ReminderSetting } from '../../../shared/reminderSetting';
import { errorText } from '../../errorText';
import type { Save } from '../../save';
import { ReminderForm } from './ReminderForm';

interface Props {
  save: Save;
  onClose: () => void;
}

/** Sets the daily reminder, beside the week. */
export function ReminderPanel({ save, onClose }: Props) {
  const [saved, setSaved] = useState<ReminderSetting | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    window.tracker.getReminder().then(setSaved, (problem) => setError(errorText(problem)));
  }, []);

  return (
    <aside aria-label="Set daily reminder">
      <header>
        <div><h2>Set daily reminder</h2></div>
        <button className="plain" aria-label="Close" onClick={onClose}>✕</button>
      </header>
      {error && <p className="bad" role="alert">{error}</p>}
      {saved && <ReminderForm saved={saved} save={save} onClose={onClose} />}
    </aside>
  );
}
