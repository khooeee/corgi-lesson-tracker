import { useState, type ReactNode } from 'react';

interface Props {
  /** What the button that saves says. */
  action: string;
  /** Whether it can't be saved as filled in. */
  disabled?: boolean;
  /** Answers whether it was saved. The form stays when it wasn't, to correct it. */
  onSave: () => Promise<boolean>;
  onCancel: () => void;
  /** The same as canceling when left out. */
  onSaved?: () => void;
  /** Beside the buttons to save and cancel. */
  moreActions?: ReactNode;
  children: ReactNode;
}

/** Fields in the side panel, with a button to save them, which works once at a time, and one to cancel. */
export function PanelForm({ action, disabled = false, onSave, onCancel, onSaved = onCancel, moreActions, children }: Props) {
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    setSaving(true);
    if (await onSave()) onSaved();
    else setSaving(false);
  };

  return (
    <form
      className="fields"
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      {children}
      <div className="actions">
        <button className="primary" disabled={saving || disabled}>{action}</button>
        <button type="button" className="plain" onClick={onCancel}>Cancel</button>
        {moreActions}
      </div>
    </form>
  );
}
