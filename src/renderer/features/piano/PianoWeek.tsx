import { formatMinutes } from '../../../shared/formatMinutes';
import type { Week } from '../../../shared/week';
import type { Save } from '../../save';
import { PianoDayField } from './PianoDayField';

/** Minutes of piano for each day of the week, holidays included. */
export function PianoWeek({ week, save }: { week: Week; save: Save }) {
  const total = week.piano.reduce((sum, day) => sum + (day.minutes ?? 0), 0);
  return (
    <section className="card piano">
      <h2>Piano <span className="muted">{formatMinutes(total)} this week</span></h2>
      <div className="piano-days">
        {week.piano.map((day) => <PianoDayField key={day.date} day={day} save={save} />)}
      </div>
    </section>
  );
}
