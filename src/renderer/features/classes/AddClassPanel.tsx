import { useState } from 'react';
import { addDays } from '../../../shared/addDays';
import { classProblem } from '../../../shared/classProblem';
import { formatDay } from '../../../shared/formatDay';
import { isDate } from '../../../shared/isDate';
import { usualRevisions } from '../../../shared/usualRevisions';
import type { Week } from '../../../shared/week';
import { weekdayOf } from '../../../shared/weekdayOf';
import type { ClassDetails } from '../../../shared/weeklyClass';
import { PanelForm } from '../../panel/PanelForm';
import { SidePanel } from '../../panel/SidePanel';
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
  const { startsOn, weekday } = details;
  const problem = classProblem(details);

  return (
    <SidePanel title="Add class" onClose={onClose}>
      <PanelForm
        action="Add class"
        disabled={problem !== null}
        onSave={() => save(window.tracker.addClass(details))}
        onCancel={onClose}
      >
        <ClassFields details={details} onChange={setDetails} />
        {isDate(startsOn) && (
          <p className="muted">The first class is {formatDay(addDays(startsOn, (weekday - weekdayOf(startsOn) + 7) % 7))}.</p>
        )}
        {details.name !== '' && problem && <p className="bad">{problem}</p>}
      </PanelForm>
    </SidePanel>
  );
}
