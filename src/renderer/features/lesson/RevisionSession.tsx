import { useState } from 'react';
import { addDays } from '../../../shared/addDays';
import { formatDay } from '../../../shared/formatDay';
import { isRevisedDay } from '../../../shared/isRevisedDay';
import { ratings, type Lesson, type Rating } from '../../../shared/lesson';
import { SidePanel } from '../../panel/SidePanel';
import type { Save } from '../../save';
import { RevisionMaterials } from './RevisionMaterials';

const descriptions: Record<Rating, string> = {
  Hard: 'I couldn’t recall it on my own',
  Good: 'I remembered with effort',
  Easy: 'I remembered easily',
};

interface Props {
  lesson: Lesson;
  today: string;
  save: Save;
  onLesson: () => void;
  onClose: () => void;
}

/** Give the learner a chance to recall the lesson before revealing any saved work. */
export function RevisionSession({ lesson, today, save, onLesson, onClose }: Props) {
  const revisedToday = lesson.revisions.at(-1)?.day === today;
  const [checking, setChecking] = useState(revisedToday);
  const [saving, setSaving] = useState(false);
  const [day, setDay] = useState(revisedToday ? '' : today);
  const alreadyAdded = lesson.revisions.some((revision) => revision.day === day);
  const canRate = isRevisedDay(day) && day > lesson.date && day <= today && !alreadyAdded;

  const rate = async (rating: Rating) => {
    if (!canRate) return;
    setSaving(true);
    if (await save(window.tracker.rateRevision(lesson, day, rating))) onLesson();
    setSaving(false);
  };

  return (
    <SidePanel title={lesson.weeklyClass.name} subtitle={`Lesson on ${formatDay(lesson.date)}`} onClose={onClose}>
      {!checking ? (
        <section className="card">
          <h3>What do you remember?</h3>
          <p>Explain the main idea or try an example without looking at your notes.</p>
          <button className="primary" onClick={() => setChecking(true)}>Check my answer</button>
        </section>
      ) : (
        <>
          {!revisedToday && <RevisionMaterials lesson={lesson} save={save} />}
          <section className="card rating">
            <label>
              Revision date
              <input
                type="date"
                min={addDays(lesson.date, 1)}
                max={today}
                value={day}
                onChange={(event) => setDay(event.target.value)}
              />
            </label>
            {alreadyAdded && <small>Already recorded. You can change the rating in the lesson.</small>}
            {!alreadyAdded && !canRate && <small>Pick a day after the lesson, up to today.</small>}
            <h3>How did you do from memory?</h3>
            {ratings.map((rating) => (
              <button key={rating} disabled={!canRate || saving} onClick={() => void rate(rating)}>
                <strong>{rating}</strong> {descriptions[rating]}
              </button>
            ))}
          </section>
        </>
      )}
      <button className="link" onClick={onLesson}>View lesson</button>
    </SidePanel>
  );
}
