import { formatDay } from '../../shared/formatDay';
import { lessonKey } from '../../shared/lessonKey';
import type { RevisionChoice, Week } from '../../shared/week';
import nap from '../storybook/art/nap.webp';
import read from '../storybook/art/read.webp';
import { SubjectSticker } from '../storybook/SubjectSticker';
import { SidePanel } from './SidePanel';

function hintFor(week: Week) {
  if (week.lessons.length || week.stillDue.length) {
    return {
      picture: read,
      title: 'Lesson details',
      message: 'Choose a class to see what’s done and what’s still due.',
    };
  }
  if (week.practices.length) {
    return {
      picture: nap,
      title: 'Daily practice',
      message: 'Click the name of a practice to edit its details here.',
    };
  }
  return {
    picture: nap,
    title: 'Plan your week',
    message: 'Use the ⋯ menu to add a class or a daily practice.',
  };
}

function dailyPrompt({ suggestions, today }: Week) {
  if (!suggestions.length) return 'No more suggestions for today.';
  if (suggestions.every(({ last }) => last?.day === today)) return 'All done for today!';
  return 'Pick a lesson to try from memory.';
}

function revisionHistoryLabel({ last }: RevisionChoice, today: string) {
  if (!last) return 'First revision';
  const when = last.day === today ? '✓ Done today' : `Last revised ${formatDay(last.day)}`;
  return last.rating ? `${when} · ${last.rating}` : when;
}

interface Props {
  week: Week;
  showAll: boolean;
  onShowAll: (show: boolean) => void;
  onRevise: (lesson: RevisionChoice) => void;
}

export function PanelHint({ week, showAll, onShowAll, onRevise }: Props) {
  const hasMore = week.unfinishedRevisions.length > 0;
  if (hasMore || week.suggestions.length) {
    const showUnfinished = showAll && hasMore;
    const lessons = showUnfinished ? week.unfinishedRevisions : week.suggestions;
    const choices = lessons.map((lesson) => {
      const { name, date, last, revision } = lesson;
      return (
        <button className="revision-choice" key={lessonKey(lesson)} onClick={() => onRevise(lesson)}>
          <SubjectSticker name={name} />
          <span>
            <strong>{name}</strong> · {formatDay(date)}
            <small className={last?.day === week.today ? 'ok' : undefined}>
              {revisionHistoryLabel(lesson, week.today)}
            </small>
            {showUnfinished && revision && (
              <small className={revision.ready ? 'ok' : undefined}>
                {revision.ready ? 'Ready today' : `Next ${formatDay(revision.next)}`}
              </small>
            )}
          </span>
        </button>
      );
    });

    if (showUnfinished) {
      return (
        <SidePanel title="Unfinished revisions" onClose={() => onShowAll(false)}>
          <section>{choices}</section>
        </SidePanel>
      );
    }
    return (
      <aside className="panel-hint suggestions">
        <img src={read} alt="" draggable={false} />
        <h2>Let’s revise</h2>
        <p>{dailyPrompt(week)}</p>
        {choices}
        {hasMore && <button onClick={() => onShowAll(true)}>Do more revision</button>}
      </aside>
    );
  }

  const { picture, title, message } = hintFor(week);
  return (
    <aside className="panel-hint">
      <img src={picture} alt="" draggable={false} />
      <h2>{title}</h2>
      <p>{message}</p>
    </aside>
  );
}
