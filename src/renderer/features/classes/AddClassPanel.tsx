import { useState } from 'react';
import { addDays } from '../../../shared/addDays';
import { classProblem } from '../../../shared/classProblem';
import { formatDay } from '../../../shared/formatDay';
import { isDate } from '../../../shared/isDate';
import { usualRevisions } from '../../../shared/usualRevisions';
import type { Week } from '../../../shared/week';
import { weekdayOf } from '../../../shared/weekdayOf';
import type { ClassDetails } from '../../../shared/weeklyClass';
import type { Save } from '../../save';
import { ClassFields } from './ClassFields';

interface Props {
  week: Week;
  save: Save;
  onClose: () => void;
}

/** Puts a new class on the timetable, beside the week. */
export function AddClassPanel({ week, save, onClose }: Props) {
  const [details, setDetails] = useState<ClassDetails>(() => ({
    name: '',
    weekday: 1,
    startsAt: null,
    endsAt: null,
    // Not earlier than today, so a new class isn't already behind.
    startsOn: week.monday > week.today ? week.monday : week.today,
    journal: true,
    revisions: usualRevisions,
    upload: false,
  }));
  const [saving, setSaving] = useState(false);
  const { startsOn, weekday } = details;

  const add = async () => {
    setSaving(true);
    if (await save(window.tracker.addClass(details))) onClose();
    else setSaving(false);
  };

  return (
    <aside aria-label="Add class">
      <header>
        <div><h2>Add class</h2></div>
        <button className="plain" aria-label="Close" onClick={onClose}>✕</button>
      </header>
      <form
        className="fields"
        onSubmit={(event) => {
          event.preventDefault();
          void add();
        }}
      >
        <ClassFields details={details} onChange={setDetails} />
        {isDate(startsOn) && (
          <p className="muted">The first class is {formatDay(addDays(startsOn, (weekday - weekdayOf(startsOn) + 7) % 7))}.</p>
        )}
        {details.name !== '' && <p className="bad">{classProblem(details)}</p>}
        <div className="actions">
          <button className="primary" disabled={saving || classProblem(details) !== null}>Add class</button>
          <button type="button" className="plain" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </aside>
  );
}
