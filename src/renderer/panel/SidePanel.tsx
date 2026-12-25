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

/** What shows beside the week, under a title and a button to close it. */
export function SidePanel({ title, subtitle, badge, onClose, children }: Props) {
  return (
    <aside aria-label={title}>
      <header>
        <div>
          <h2>{title}</h2>
          {subtitle && <span className="muted">{subtitle}</span>}
        </div>
        {badge}
        <button className="plain" aria-label="Close" onClick={onClose}>✕</button>
      </header>
      {children}
    </aside>
  );
}
