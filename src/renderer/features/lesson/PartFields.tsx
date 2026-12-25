import type { Lesson, LessonPart } from '../../../shared/lesson';
import type { Save } from '../../save';
import { FileSection } from './FileSection';
import { LinkForm } from './LinkForm';
import { NotesField } from './NotesField';

interface Props {
  lesson: Lesson;
  part: LessonPart;
  save: Save;
}

/** Notes, files and links for one part of a lesson. All of them are optional. */
export function PartFields({ lesson, part, save }: Props) {
  return (
    <>
      <NotesField lesson={lesson} part={part} save={save} />
      <FileSection lesson={lesson} part={part} save={save} />
      <LinkForm lesson={lesson} part={part} save={save} />
    </>
  );
}
