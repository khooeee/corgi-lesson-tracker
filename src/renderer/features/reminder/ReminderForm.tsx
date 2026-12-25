import { useState } from 'react';
import type { ReminderSetting } from '../../../shared/reminderSetting';
import type { Save } from '../../save';

interface Props {
  saved: ReminderSetting;
  save: Save;
  onClose: () => void;
}

/** Whether to remind and at what time, with a button to see the reminder now. */
export function ReminderForm({ saved, save, onClose }: Props) {
  const [on, setOn] = useState(saved.on);
  const [at, setAt] = useState(saved.at);
  const [saving, setSaving] = useState(false);

  const saveSetting = async () => {
    setSaving(true);
    if (await save(window.tracker.saveReminder({ on, at }))) onClose();
    else setSaving(false);
  };

  return (
    <form
      className="fields"
      onSubmit={(event) => {
        event.preventDefault();
        void saveSetting();
      }}
    >
      <label className="check">
        <input autoFocus type="checkbox" checked={on} onChange={(event) => setOn(event.target.checked)} />
        Remind me every day
      </label>
      <label>
        Time
        <input type="time" disabled={!on} value={at} onChange={(event) => setAt(event.target.value)} />
      </label>
      <p className="muted">
        Only when daily practice, lesson content or a journal is waiting. The app must be open, though its window can be closed.
      </p>
      <div className="actions">
        <button className="primary" disabled={saving || at === ''}>Save</button>
        <button type="button" className="plain" onClick={onClose}>Cancel</button>
        <button type="button" className="at-end" onClick={() => void save(window.tracker.showReminder())}>Show it now</button>
      </div>
    </form>
  );
}
