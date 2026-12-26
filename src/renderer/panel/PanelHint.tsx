import type { Week } from '../../shared/week';
import nap from '../storybook/art/nap.webp';
import read from '../storybook/art/read.webp';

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

export function PanelHint({ week }: { week: Week }) {
  const { picture, title, message } = hintFor(week);
  return (
    <aside className="panel-hint">
      <img src={picture} alt="" draggable={false} />
      <h2>{title}</h2>
      <p>{message}</p>
    </aside>
  );
}
