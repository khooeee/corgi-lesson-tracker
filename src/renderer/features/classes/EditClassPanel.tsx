import { useState } from 'react';
import { classProblem } from '../../../shared/classProblem';
import { formatDay } from '../../../shared/formatDay';
import type { Lesson } from '../../../shared/lesson';
import { scheduleChanges } from '../../../shared/scheduleChanges';
import type { ClassDetails } from '../../../shared/weeklyClass';
import { PanelForm } from '../../panel/PanelForm';
import { RemoveSection } from '../../panel/RemoveSection';
import { SidePanel } from '../../panel/SidePanel';
import type { Save } from '../../save';
import { ClassFields } from './ClassFields';
import { StartingWeekField } from './StartingWeekField';

interface Props {
  /** One of the class's lessons. Its form starts as the class was that day. */
  lesson: Lesson;
  /** The week on screen. Removing the class starts with it. */
  monday: string;
  save: Save;
  onClose: () => void;
}

/** Edits or removes a class, beside the week. */
export function EditClassPanel({ lesson, monday, save, onClose }: Props) {
  const { weeklyClass } = lesson;
  const [details, setDetails] = useState<ClassDetails>(weeklyClass);
  const [from, setFrom] = useState(monday);
  const problem = classProblem(details);

  return (
    <SidePanel title={`Edit ${weeklyClass.name}`} onClose={onClose}>
      <PanelForm
        action="Save"
        disabled={problem !== null}
        onSave={() => save(window.tracker.editClass(lesson, details, from))}
        onCancel={onClose}
      >
        <ClassFields details={details} onChange={setDetails} />
        {scheduleChanges(weeklyClass, details) && (
          <>
            <StartingWeekField monday={monday} value={from} onChange={setFrom} />
            <p className="muted">Earlier weeks keep the old day, journal, revise and upload choices.</p>
          </>
        )}
        {problem && <p className="bad">{problem}</p>}
      </PanelForm>
      <RemoveSection
        what="class"
        onRemove={() => save(window.tracker.removeClass(weeklyClass.id, monday))}
        onRemoved={onClose}
      >
        Remove it from the week of {formatDay(monday)} on. Earlier weeks keep the class and its saved work.
      </RemoveSection>
    </SidePanel>
  );
}
