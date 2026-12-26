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

function revisionHistoryLabel({ last }: RevisionChoice, today: string) {
  if (!last) return 'First revision';
  const when = last.day === today ? 'Revised today' : `Last revised ${formatDay(last.day)}`;
  return last.rating ? `${when} · ${last.rating}` : when;
}

interface Props {
  week: Week;
  showAll: boolean;
  onShowAll: (show: boolean) => void;
  onRevise: (lesson: RevisionChoice) => void;
}

export function PanelHint({ week, showAll, onShowAll, onRevise }: Props) {
  if (week.unfinishedRevisions.length) {
    const lessons = showAll ? week.unfinishedRevisions : week.suggestions;
    const choices = lessons.map((lesson) => {
      const { name, date, ready, next } = lesson;
      return (
        <button className="revision-choice" key={lessonKey(lesson)} onClick={() => onRevise(lesson)}>
          <SubjectSticker name={name} />
          <span>
            <strong>{name}</strong> · {formatDay(date)}
            <small>{revisionHistoryLabel(lesson, week.today)}</small>
            {showAll && (
              <small className={ready ? 'ok' : undefined}>{ready ? 'Ready today' : `Next ${formatDay(next)}`}</small>
            )}
          </span>
        </button>
      );
    });

    if (showAll) {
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
        <p>{choices.length ? 'Pick a lesson to try from memory.' : 'No more suggestions for today.'}</p>
        {choices}
        <button onClick={() => onShowAll(true)}>Do more revision</button>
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
