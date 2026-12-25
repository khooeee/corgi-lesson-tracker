import type { ReactNode } from 'react';
import type { Lesson } from '../../../shared/lesson';
import { SectionStatus, type Section } from './SectionStatus';

interface Props {
  title: string;
  lesson: Lesson;
  section: Section;
  children: ReactNode;
}

/** Frames one section of a lesson in the side panel, with its name and status in a shaded bar. */
export function SectionCard({ title, lesson, section, children }: Props) {
  return (
    <section className="card section-card">
      <div className="section-title">
        <h3>{title}</h3>
        <SectionStatus lesson={lesson} section={section} />
      </div>
      <div className="section-body">{children}</div>
    </section>
  );
}
