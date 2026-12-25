import { useState } from 'react';
import type { Week } from '../../shared/week';

/** Only this week's classes with work to do count toward the walk home. */
export function WeekWalk({ week }: { week: Week }) {
  const expected = week.lessons.filter(({ progress }) => progress.state !== 'skipped' && progress.state !== 'none');
  const total = expected.length;
  const done = expected.filter(({ progress }) => progress.state === 'done').length;

  if (!total) {
    return (
      <div className="lane" aria-hidden="true">
        <div className={`corgi ${week.holidays.length ? 'on-holiday' : 'read'}`} />
      </div>
    );
  }

  const holiday = week.holidays.some(({ from, to }) => from <= week.today && week.today <= to);
  const pose = done === total ? 'nap' : holiday ? 'on-holiday' : 'trot';

  return (
    <>
      <span className="signpost">
        <span role="status">{done} of {total}<br />{total === 1 ? 'class' : 'classes'} done</span>
      </span>
      <div className="lane" aria-hidden="true">
        <Trail progress={done / total} pose={pose} />
      </div>
    </>
  );
}

/** Only animate the legs while the trail changes length. Reduce Motion skips the transition. */
function Trail({ progress, pose }: { progress: number; pose: string }) {
  const [walking, setWalking] = useState(false);
  return (
    <div
      className="trail"
      style={{ width: `${100 * progress}%` }}
      onTransitionRun={() => setWalking(true)}
      onTransitionEnd={() => setWalking(false)}
      onTransitionCancel={() => setWalking(false)}
    >
      <div className={`corgi ${walking ? 'walking' : pose}`} />
    </div>
  );
}
