import { formatDay } from '../../shared/formatDay';
import type { Lesson } from '../../shared/lesson';
import { lessonKey } from '../../shared/lessonKey';
import type { Week } from '../../shared/week';
import nap from '../storybook/art/nap.webp';
import read from '../storybook/art/read.webp';
import { SubjectSticker } from '../storybook/SubjectSticker';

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

export function PanelHint({ week, onRevise }: { week: Week; onRevise: (lesson: Lesson) => void }) {
  if (week.suggestions.length) {
    return (
      <aside className="panel-hint suggestions">
        <img src={read} alt="" draggable={false} />
        <h2>Let’s revise</h2>
        <p>Pick a lesson to try from memory.</p>
        {week.suggestions.map((lesson) => {
          const last = lesson.revisions.at(-1);
          return (
            <button key={lessonKey(lesson)} onClick={() => onRevise(lesson)}>
              <SubjectSticker name={lesson.weeklyClass.name} />
              <span>
                <strong>{lesson.weeklyClass.name}</strong> · {formatDay(lesson.date)}
                <small>{last ? `Last revised ${formatDay(last.day)}` : 'First revision'}{last?.rating && ` · ${last.rating}`}</small>
              </span>
            </button>
          );
        })}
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
