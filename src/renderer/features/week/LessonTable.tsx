import { Fragment } from 'react';
import { formatDay } from '../../../shared/formatDay';
import type { Lesson } from '../../../shared/lesson';
import { lessonKey } from '../../../shared/lessonKey';
import { partLabel } from '../../../shared/partLabel';
import { LessonRow } from './LessonRow';

interface Props {
  title?: string;
  lessons: Lesson[];
  today: string;
  selectedKey: string | null;
  onSelect: (lesson: Lesson) => void;
}

/** Lessons grouped by day, one row each. The first day's line also names the columns. */
export function LessonTable({ title, lessons, today, selectedKey, onSelect }: Props) {
  const days = [...Map.groupBy(lessons, (lesson) => lesson.date)];
  return (
    <section className="card lessons">
      {title && <h2>{title}</h2>}
      <table>
        <tbody>
          {days.map(([date, onDay], index) => (
            <Fragment key={date}>
              <tr className={`day ${date === today ? 'today' : ''}`}>
                {/* Keeps the day above the class names, not the times. */}
                <td />
                <th className="date">{formatDay(date)}{date === today && ' · Today'}</th>
                {index === 0 ? (
                  <>
                    <th scope="col">{partLabel('content')}</th>
                    <th scope="col">{partLabel('journal')}</th>
                    <th scope="col">Revised</th>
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
                  onSelect={() => onSelect(lesson)}
                />
              ))}
            </Fragment>
          ))}
        </tbody>
      </table>
    </section>
  );
}
