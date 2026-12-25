import { useState } from 'react';
import type { Lesson, LessonPart } from '../../../shared/lesson';
import type { Save } from '../../save';

interface Props {
  lesson: Lesson;
  part: LessonPart;
  save: Save;
}

/** The files and links of one part of a lesson, and the button to add more files. */
export function FileSection({ lesson, part, save }: Props) {
  const [adding, setAdding] = useState(false);
  const files = lesson.files.filter((file) => file.part === part);

  const add = async () => {
    setAdding(true);
    await save(window.tracker.addFiles(lesson, part));
    setAdding(false);
  };

  return (
    <>
      {files.length > 0 && (
        <ul className="items">
          {files.map((file) => (
            <li key={file.id}>
              <button
                className={file.url ? 'link address' : 'link'}
                title={file.url}
                onClick={() => void save(window.tracker.openFile(file.id))}
              >
                {file.name}
              </button>
              <button
                className="plain"
                aria-label={`Remove ${file.name}`}
                onClick={() => void save(window.tracker.removeFile(file.id))}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
      <button disabled={adding} onClick={() => void add()}>{adding ? 'Adding…' : 'Add files'}</button>
    </>
  );
}
