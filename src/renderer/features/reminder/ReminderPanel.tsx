import { useEffect, useState } from 'react';
import type { ReminderSetting } from '../../../shared/reminderSetting';
import { errorText } from '../../errorText';
import { SidePanel } from '../../panel/SidePanel';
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
    <SidePanel title="Set daily reminder" onClose={onClose}>
      {error && <p className="bad" role="alert">{error}</p>}
      {saved && <ReminderForm saved={saved} save={save} onClose={onClose} />}
    </SidePanel>
  );
}
