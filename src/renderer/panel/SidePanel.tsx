import type { ReactNode } from 'react';

interface Props {
  title: string;
  /** Under the title. */
  subtitle?: string;
  /** Beside the title. */
  badge?: ReactNode;
  onClose: () => void;
  children: ReactNode;
}

/** A non-modal dialog lets Escape close the panel while the week stays clickable. */
export function SidePanel({ title, subtitle, badge, onClose, children }: Props) {
  return (
    <dialog className="side-panel" open closedby="closerequest" aria-label={title} onClose={onClose}>
      <header>
        <div>
          <h2>{title}</h2>
          {subtitle && <span className="muted">{subtitle}</span>}
        </div>
        {badge}
        <button className="plain" aria-label="Close" onClick={onClose}>✕</button>
      </header>
      {children}
    </dialog>
  );
}
