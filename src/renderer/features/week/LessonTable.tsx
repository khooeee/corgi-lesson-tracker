import { Fragment } from 'react';
import { formatDay } from '../../../shared/formatDay';
import type { Lesson } from '../../../shared/lesson';
import { lessonKey } from '../../../shared/lessonKey';
import { partLabel } from '../../../shared/partLabel';
import type { Save } from '../../save';
import { LessonRow } from './LessonRow';

interface Props {
  title?: string;
  lessons: Lesson[];
  today: string;
  selectedKey: string | null;
  onSelect: (lesson: Lesson, action?: 'revise') => void;
  save: Save;
}

/** Lessons grouped by day, one row each. The first day's line also names the columns. */
export function LessonTable({ title, lessons, today, selectedKey, onSelect, save }: Props) {
  const days = [...Map.groupBy(lessons, (lesson) => lesson.date)];
  return (
    <section className="card lessons">
      {title && <h2>{title}</h2>}
      <table>
        <tbody>
          {days.map(([date, onDay], index) => (
            <Fragment key={date}>
              <tr className={`day ${date === today ? 'today' : ''}`}>
                <th className="date" colSpan={2}>{formatDay(date)}{date === today && ' · Today'}</th>
                {index === 0 ? (
                  <>
                    <th scope="col">{partLabel('content')}</th>
                    <th scope="col">{partLabel('journal')}</th>
                    <th scope="col">Revision</th>
                    <th scope="col">Status</th>
                  </>
                ) : (
                  <td colSpan={4} />
                )}
              </tr>
              {onDay.map((lesson) => (
                <LessonRow
                  key={lessonKey(lesson)}
                  lesson={lesson}
                  selected={lessonKey(lesson) === selectedKey}
                  onSelect={(action) => onSelect(lesson, action)}
                  save={save}
                />
              ))}
            </Fragment>
          ))}
        </tbody>
      </table>
    </section>
  );
}
