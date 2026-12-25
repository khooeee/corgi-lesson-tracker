import { formatDay } from '../../../shared/formatDay';
import type { Week } from '../../../shared/week';
import type { Form } from '../../form';

interface Props {
  week: Week;
  onOpenForm: (form: Form) => void;
}

/** Why a week has no classes. */
export function EmptyWeek({ week: { classesStart, sunday, practices }, onOpenForm }: Props) {
  if (!classesStart && !practices.length) {
    return (
      <section className="empty">
        <h2>A fresh page</h2>
        <p>What would you like to learn?</p>
        <div className="actions">
          <button className="primary" onClick={() => onOpenForm('addClass')}>Add class</button>
          <button onClick={() => onOpenForm('addPractice')}>Add daily practice</button>
        </div>
      </section>
    );
  }

  return (
    <p className="empty">
      {classesStart && sunday < classesStart ? `Classes start ${formatDay(classesStart)}.` : 'No classes this week.'}
    </p>
  );
}
