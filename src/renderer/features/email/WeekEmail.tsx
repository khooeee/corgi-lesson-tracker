import { formatDay } from '../../../shared/formatDay';
import type { Lesson } from '../../../shared/lesson';
import { progressItems } from '../../../shared/progressItems';
import type { Week } from '../../../shared/week';
import { EmailTable } from './EmailTable';

const withProgress = (lessons: Lesson[]) => lessons.filter((lesson) => progressItems(lesson).length > 0);

/** The progress of a week's classes, as an email. Its look is all inline, because a stylesheet isn't copied with it. */
export function WeekEmail({ week }: { week: Week }) {
  const lastWeek = withProgress(week.stillDue);
  const thisWeek = withProgress(week.lessons);

  return (
    <>
      <p style={{ margin: 0 }}>
        <b>Progress for {formatDay(week.monday)} – {formatDay(week.sunday)}</b>
      </p>
      {lastWeek.length > 0 && <EmailTable title="Still due from last week" lessons={lastWeek} />}
      {thisWeek.length > 0 && <EmailTable title="This week" lessons={thisWeek} />}
      {lastWeek.length + thisWeek.length === 0 && (
        <p style={{ margin: '16px 0 0' }}>No classes to report yet.</p>
      )}
    </>
  );
}
