import { formatDay } from '../../../shared/formatDay';
import type { Lesson } from '../../../shared/lesson';
import { outstandingWork } from '../../../shared/outstandingWork';
import type { Week } from '../../../shared/week';
import { EmailTable } from './EmailTable';

const outstanding = (lessons: Lesson[]) => lessons.filter((lesson) => outstandingWork(lesson).length > 0);

/** What is outstanding for a week, as an email. Its look is all inline, because a stylesheet isn't copied with it. */
export function WeekEmail({ week }: { week: Week }) {
  const lastWeek = outstanding(week.stillDue);
  const thisWeek = outstanding(week.lessons);
  const piano = week.piano.filter(({ state }) => state === 'missed' || state === 'today');

  return (
    <>
      <p style={{ margin: 0 }}>
        <b>Outstanding for {formatDay(week.monday)} – {formatDay(week.sunday)}</b>
      </p>
      {lastWeek.length > 0 && <EmailTable title="Still due from last week" lessons={lastWeek} />}
      {thisWeek.length > 0 && <EmailTable title="This week" lessons={thisWeek} />}
      {piano.length > 0 && (
        <p style={{ margin: '16px 0 0' }}>
          <b>Piano not practiced:</b> {piano.map(({ date }) => formatDay(date)).join(' · ')}
        </p>
      )}
      {lastWeek.length + thisWeek.length + piano.length === 0 && (
        <p style={{ margin: '16px 0 0' }}>Nothing is outstanding.</p>
      )}
    </>
  );
}
