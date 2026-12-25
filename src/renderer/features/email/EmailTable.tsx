import type { CSSProperties } from 'react';
import { formatDay } from '../../../shared/formatDay';
import type { Lesson } from '../../../shared/lesson';
import { lessonKey } from '../../../shared/lessonKey';
import { progressItems } from '../../../shared/progressItems';

const cell: CSSProperties = { border: '1px solid #e3d7c8', padding: '8px 10px', textAlign: 'left', verticalAlign: 'top' };
const heading: CSSProperties = { ...cell, width: '50%', background: '#f3ebe1', color: '#2b2118' };

/** How far along each lesson is. The widths are set so that two tables in one email line up. */
export function EmailTable({ title, lessons }: { title: string; lessons: Lesson[] }) {
  return (
    <>
      <p style={{ margin: '16px 0 6px' }}><b>{title}</b></p>
      <table style={{ borderCollapse: 'collapse', width: '100%', maxWidth: 600 }}>
        <thead>
          <tr>
            <th style={heading}>Class</th>
            <th style={heading}>Progress</th>
          </tr>
        </thead>
        <tbody>
          {lessons.map((lesson) => (
            <tr key={lessonKey(lesson)}>
              <td style={cell}>
                <b>{lesson.weeklyClass.name}</b>
                <div style={{ color: '#75665a' }}>{formatDay(lesson.date)}</div>
              </td>
              <td style={cell}>
                {/* The tick also tells them apart in plain text, which has no color. */}
                {progressItems(lesson).map(({ label, done }) => (
                  <div key={label} style={{ color: done ? '#1c7a4b' : '#bf3030' }}>{done && '✓ '}{label}</div>
                ))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
