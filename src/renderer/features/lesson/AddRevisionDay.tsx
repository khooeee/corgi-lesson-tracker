import { useState } from 'react';
import { addDays } from '../../../shared/addDays';
import { formatDay } from '../../../shared/formatDay';
import { hasDayToAdd } from '../../../shared/hasDayToAdd';
import type { Lesson, RevisedDay } from '../../../shared/lesson';

interface Props {
  lesson: Lesson;
  today: string;
  onAdd: (day: RevisedDay) => Promise<void>;
}

/** Picks a day to add to the revised ones. Says when the next one can be added if there is none to pick. */
export function AddRevisionDay({ lesson, today, onAdd }: Props) {
  /** Null until a day is picked, so the field follows today. */
  const [pickedDay, setPickedDay] = useState<string | null>(null);
  const isRevised = (day: string) => lesson.revisedOn.some((revised) => revised === day);
  // Empty once today is added, so it doesn't offer a day that is already in the list.
  const day = pickedDay ?? (isRevised(today) ? '' : today);
  const firstDay = addDays(lesson.date, 1);

  if (today < firstDay) return <p className="muted">Revising counts from {formatDay(firstDay)}.</p>;
  if (!hasDayToAdd(lesson, today)) return <p className="muted">You can add another day tomorrow.</p>;

  const add = async () => {
    await onAdd(day as RevisedDay);
    setPickedDay(null);
  };

  return (
    <div className="add-day">
      <label htmlFor="revision-day">{lesson.revisedOn.length > 0 ? 'Add another day' : 'Add a day'}</label>
      <div className="actions">
        <input
          id="revision-day"
          type="date"
          min={firstDay}
          max={today}
          value={day}
          onChange={(event) => setPickedDay(event.target.value)}
        />
        <button disabled={!day || isRevised(day)} onClick={() => void add()}>Add day</button>
      </div>
      {isRevised(day) && <small>{formatDay(day)} is already added.</small>}
    </div>
  );
}
