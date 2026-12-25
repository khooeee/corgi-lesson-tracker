import type { CSSProperties } from 'react';
import { formatDay } from '../../../shared/formatDay';
import type { Lesson } from '../../../shared/lesson';
import { lessonKey } from '../../../shared/lessonKey';
import { outstandingWork } from '../../../shared/outstandingWork';

const cell: CSSProperties = { border: '1px solid #e3d7c8', padding: '8px 10px', textAlign: 'left', verticalAlign: 'top' };
const heading: CSSProperties = { ...cell, background: '#f3ebe1', color: '#2b2118' };

/** What is left for each lesson. The widths are set so that two tables in one email line up. */
export function EmailTable({ title, lessons }: { title: string; lessons: Lesson[] }) {
  return (
    <>
      <p style={{ margin: '16px 0 6px' }}><b>{title}</b></p>
      <table style={{ borderCollapse: 'collapse', width: '100%', maxWidth: 600 }}>
        <thead>
          <tr>
            <th style={{ ...heading, width: '40%' }}>Class</th>
            <th style={{ ...heading, width: '38%' }}>To do</th>
            <th style={{ ...heading, width: '22%' }}>Due by</th>
          </tr>
        </thead>
        <tbody>
          {lessons.map((lesson) => (
            <tr key={lessonKey(lesson)}>
              <td style={cell}>
                <b>{lesson.weeklyClass.name}</b>
                <div style={{ color: '#75665a' }}>
                  {[formatDay(lesson.date), lesson.weeklyClass.program].filter(Boolean).join(' · ')}
                </div>
              </td>
              <td style={cell}>{outstandingWork(lesson).map((work) => <div key={work}>{work}</div>)}</td>
              <td style={cell}>{formatDay(lesson.dueBy)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
