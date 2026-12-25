import { useState } from 'react';
import type { LessonPart, LessonRef } from '../../../shared/lesson';
import { partLabel } from '../../../shared/partLabel';
import type { Save } from '../../save';

interface Props {
  lesson: LessonRef;
  part: LessonPart;
  save: Save;
}

/** Adds a link to something online, instead of a file. */
export function LinkForm({ lesson, part, save }: Props) {
  const [address, setAddress] = useState('');
  const [adding, setAdding] = useState(false);

  const add = async () => {
    setAdding(true);
    // What was typed stays when it can't be saved, to correct it.
    if (await save(window.tracker.addLink(lesson, part, address))) setAddress('');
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
        aria-label={`${partLabel(part)} link`}
        placeholder="Or paste a link"
        value={address}
        onChange={(event) => setAddress(event.target.value)}
      />
      <button disabled={adding || address.trim() === ''}>Add link</button>
    </form>
  );
}
