import { useState } from 'react';
import { addDays } from '../../../shared/addDays';
import { formatDay } from '../../../shared/formatDay';
import { isRevisedDay } from '../../../shared/isRevisedDay';
import { ratings, type Lesson, type Rating } from '../../../shared/lesson';
import { SidePanel } from '../../panel/SidePanel';
import type { Save } from '../../save';
import { PartFields } from './PartFields';
import { ratingHint } from './ratingHint';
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

/** The selected day owns its notes, files and links even before it has a rating. */
export function RevisionSession({ lesson, today, save, onLesson, onClose }: Props) {
  const revisedToday = lesson.revisions.at(-1)?.day === today;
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
      <RevisionMaterials lesson={lesson} save={save} />
      <section className="card">
        <label className="revision-date">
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
        {canRate && <PartFields key={day} lesson={lesson} part={day} save={save} />}
        <section className="rating">
          <h3>How did you do from memory?</h3>
          {ratings.map((rating) => (
            <button
              key={rating}
              title={canRate ? ratingHint(lesson, day, rating) : undefined}
              disabled={!canRate || saving}
              onClick={() => void rate(rating)}
            >
              <strong>{rating}</strong> {descriptions[rating]}
            </button>
          ))}
        </section>
      </section>
      <button className="link" onClick={onLesson}>Edit lesson</button>
    </SidePanel>
  );
}
