import { useState, type ReactNode } from 'react';
import { PanelForm } from './PanelForm';

interface Props {
  /** What is removed, such as "class". */
  what: string;
  /** Answers whether it was removed. */
  onRemove: () => Promise<boolean>;
  onRemoved: () => void;
  /** What removing it does. */
  children: ReactNode;
}

/** Removes what the side panel edits. Asks first, so one click can't remove it. */
export function RemoveSection({ what, onRemove, onRemoved, children }: Props) {
  const [asking, setAsking] = useState(false);

  if (!asking) return <button onClick={() => setAsking(true)}>Remove {what}…</button>;

  return (
    <PanelForm action="Remove" onSave={onRemove} onSaved={onRemoved} onCancel={() => setAsking(false)}>
      <h3>Remove {what}</h3>
      <p className="muted">{children}</p>
    </PanelForm>
  );
}
