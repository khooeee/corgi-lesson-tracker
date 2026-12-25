import { formatDay } from '../../../shared/formatDay';
import type { Practice } from '../../../shared/practice';
import type { Week } from '../../../shared/week';
import { weekdayNames } from '../../../shared/weekdayNames';
import type { Save } from '../../save';
import { PracticeRow } from './PracticeRow';

interface Props {
  week: Week;
  save: Save;
  onEdit: (practice: Practice) => void;
}

/** What is practiced every day: a row for each practice and a column for each day, holidays included. */
export function PracticeTable({ week: { practices, today }, save, onEdit }: Props) {
  if (practices.length === 0) return null;
  return (
    <section className="practice" aria-labelledby="daily-practice">
      <table>
        <thead>
          <tr>
            <th scope="col" id="daily-practice">Daily practice</th>
            {practices[0].days.map(({ date }, index) => (
              <th key={date} scope="col" className={date === today ? 'today' : undefined}>
                <time dateTime={date} title={formatDay(date)} aria-label={formatDay(date)}>
                  {weekdayNames[index].slice(0, 3)}
                </time>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {practices.map((row) => (
            <PracticeRow key={row.practice.id} row={row} today={today} save={save} onEdit={() => onEdit(row.practice)} />
          ))}
        </tbody>
      </table>
    </section>
  );
}
