import { useState } from 'react';
import type { LessonRef } from '../../../shared/lesson';
import type { ClassUpload } from '../../../shared/weeklyClass';
import type { Save } from '../../save';

interface Props {
  lesson: LessonRef;
  kind: ClassUpload;
  save: Save;
}

/** Adds a link to a recording or summary that is online, instead of a file. */
export function LinkForm({ lesson, kind, save }: Props) {
  const [address, setAddress] = useState('');
  const [adding, setAdding] = useState(false);

  const add = async () => {
    setAdding(true);
    // What was typed stays when it can't be saved, to correct it.
    if (await save(window.tracker.addLink(lesson, kind, address))) setAddress('');
    setAdding(false);
  };

  return (
    <form
      className="link-form"
      onSubmit={(event) => {
        event.preventDefault();
        void add();
      }}
    >
      <input
        aria-label={`Link to the ${kind}`}
        placeholder="Or paste a link"
        value={address}
        onChange={(event) => setAddress(event.target.value)}
      />
      <button disabled={adding || address.trim() === ''}>Add link</button>
    </form>
  );
}
