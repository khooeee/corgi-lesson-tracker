import type { PracticeWeek } from '../../../shared/practice';
import { practiceTotal } from '../../../shared/practiceTotal';
import type { Save } from '../../save';
import { MinutesField } from './MinutesField';
import { TickField } from './TickField';

const labels = { off: '', done: '✓ Done', missed: 'Missed', today: 'Today', upcoming: '' };

interface Props {
  row: PracticeWeek;
  save: Save;
  onEdit: () => void;
}

/** A practice, its total for the week, and a field for each day. Click its name to edit it. */
export function PracticeRow({ row, save, onEdit }: Props) {
  const { practice, days } = row;
  const Field = practice.tracks === 'minutes' ? MinutesField : TickField;
  return (
    <tr>
      <th scope="row">
        <button className="link" onClick={onEdit}>{practice.name}</button>
        <small>{practiceTotal(row)} this week</small>
      </th>
      {days.map((day) => (
        <td key={day.date} className={day.state}>
          {day.state !== 'off' && <Field practice={practice} day={day} save={save} />}
          <small>{labels[day.state]}</small>
        </td>
      ))}
    </tr>
  );
}
