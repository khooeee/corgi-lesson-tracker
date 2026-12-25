import type { ReactNode } from 'react';

interface Props {
  title: string;
  status: ReactNode;
  children: ReactNode;
}

/** Frames one section of the side panel, with its name and status in a shaded bar. */
export function SectionCard({ title, status, children }: Props) {
  return (
    <section className="card section-card">
      <div className="section-title">
        <h3>{title}</h3>
        {status}
      </div>
      <div className="section-body">{children}</div>
    </section>
  );
}
