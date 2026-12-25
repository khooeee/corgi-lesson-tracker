import type { Lesson } from '../../../shared/lesson';
import { partLabel } from '../../../shared/partLabel';
import type { Save } from '../../save';
import { PartFields } from './PartFields';
import { SectionCard } from './SectionCard';

interface Props {
  lesson: Lesson;
  part: 'content' | 'journal';
  save: Save;
}

/** The section of the side panel for a lesson's content or journal. */
export function PartSection({ lesson, part, save }: Props) {
  return (
    <SectionCard title={partLabel(part)} lesson={lesson} section={part}>
      <PartFields lesson={lesson} part={part} save={save} />
    </SectionCard>
  );
}
