import { useState } from 'react';
import { classProblem } from '../../../shared/classProblem';
import type { Lesson } from '../../../shared/lesson';
import { sameUpload } from '../../../shared/sameUpload';
import type { ClassDetails } from '../../../shared/weeklyClass';
import type { Save } from '../../save';
import { ClassFields } from './ClassFields';
import { RemoveClassSection } from './RemoveClassSection';
import { StartingWeekField } from './StartingWeekField';

interface Props {
  /** One of the class's lessons. Its form starts as the class was that day. */
  lesson: Lesson;
  /** The week on screen. */
  monday: string;
  save: Save;
  onClose: () => void;
}

/** Edits or removes a class, beside the week. */
export function EditClassPanel({ lesson, monday, save, onClose }: Props) {
  const { weeklyClass } = lesson;
  const [details, setDetails] = useState<ClassDetails>(weeklyClass);
  const [from, setFrom] = useState(monday);
  const [saving, setSaving] = useState(false);
  const problem = classProblem(details);
  const asksWeek =
    details.weekday !== weeklyClass.weekday ||
    details.journal !== weeklyClass.journal ||
    details.revise !== weeklyClass.revise ||
    !sameUpload(details.upload, weeklyClass.upload);

  const submit = async () => {
    setSaving(true);
    if (await save(window.tracker.editClass(lesson, details, from))) onClose();
    else setSaving(false);
  };

  return (
    <aside aria-label={`Edit ${weeklyClass.name}`}>
      <header>
        <div><h2>Edit {weeklyClass.name}</h2></div>
        <button className="plain" aria-label="Close" onClick={onClose}>✕</button>
      </header>
      <form
        className="fields"
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        <ClassFields details={details} onChange={setDetails} />
        {asksWeek && (
          <>
            <StartingWeekField monday={monday} value={from} onChange={setFrom} />
            <p className="muted">Earlier weeks keep the old day, journal, revise and upload choices.</p>
          </>
        )}
        {problem && <p className="bad">{problem}</p>}
        <div className="actions">
          <button className="primary" disabled={saving || problem !== null}>Save</button>
          <button type="button" className="plain" onClick={onClose}>Cancel</button>
        </div>
      </form>
      <RemoveClassSection classId={weeklyClass.id} monday={monday} save={save} onRemoved={onClose} />
    </aside>
  );
}
