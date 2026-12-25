import { formatDay } from '../../../shared/formatDay';
import type { Practice } from '../../../shared/practice';
import type { Week } from '../../../shared/week';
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
    <section className="card practice">
      <h2>Daily practice</h2>
      <table>
        <thead>
          <tr>
            <th scope="col">Practice</th>
            {practices[0].days.map(({ date }) => (
              <th key={date} scope="col" className={date === today ? 'today' : undefined}>{formatDay(date)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {practices.map((row) => (
            <PracticeRow key={row.practice.id} row={row} save={save} onEdit={() => onEdit(row.practice)} />
          ))}
        </tbody>
      </table>
    </section>
  );
}
