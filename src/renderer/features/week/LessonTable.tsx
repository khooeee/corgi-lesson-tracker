import { Fragment } from 'react';
import { formatDay } from '../../../shared/formatDay';
import type { Lesson } from '../../../shared/lesson';
import { lessonKey } from '../../../shared/lessonKey';
import { LessonRow } from './LessonRow';

interface Props {
  title: string;
  lessons: Lesson[];
  today: string;
  selectedKey: string | null;
  onSelect: (lesson: Lesson) => void;
}

/** Lessons grouped by day, one row each. */
export function LessonTable({ title, lessons, today, selectedKey, onSelect }: Props) {
  const days = [...Map.groupBy(lessons, (lesson) => lesson.date)];
  return (
    <section className="card">
      <table>
        <thead>
          <tr>
            {/* Covers the times too, which need no heading. */}
            <th scope="col" colSpan={2}>{title}</th>
            <th scope="col">Journal</th>
            <th scope="col">Revised</th>
            <th scope="col">Upload</th>
            <th scope="col">Status</th>
          </tr>
        </thead>
        <tbody>
          {days.map(([date, onDay]) => (
            <Fragment key={date}>
              <tr className="day">
                <th scope="rowgroup" colSpan={6}>{formatDay(date)}{date === today && ' · Today'}</th>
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
