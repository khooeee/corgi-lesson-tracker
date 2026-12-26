import { useState } from 'react';
import { art } from './garden/art';
import type { Discovery } from './garden/discoveries';

interface Props {
  done: number;
  total: number;
  holiday?: boolean;
  discovery: Discovery;
  onRead: () => void;
}

export function WeekWalk({ done, total, holiday, discovery, onRead }: Props) {
  const [walking, setWalking] = useState(false);
  // A completed week opens as a still picture. Only celebrate the walk that earned it.
  const [alreadyEarned] = useState(discovery.classes > 0);

  if (!total) {
    return (
      <div className="lane" aria-hidden="true">
        <div className={`corgi ${holiday ? 'on-holiday' : 'read'}`} />
      </div>
    );
  }

  const progress = done / total;
  const complete = done === total;
  const pose = complete ? 'happy' : holiday ? 'on-holiday' : 'trot';
  const stage = progress < .25 ? 'seed' : progress < .5 ? 'leaves' : 'buds';
  const plant = complete ? discovery.plant : stage;
  const count = `${done} of ${total}`;

  return (
    <>
      <span className="signpost">
        <span role="status">
          {complete ? 'You did it!' : count}<br />
          {complete ? `${count} done` : `${total === 1 ? 'class' : 'classes'} done`}
        </span>
      </span>
      {complete && (
        <button className="read-story" title={discovery.title} aria-label={`Read story: ${discovery.title}`} onClick={onRead}>
          Read story ›
        </button>
      )}
      <div className={`walk ${!alreadyEarned && complete ? 'celebrate' : ''}`} aria-hidden="true">
        <div className="lane">
          <div
            className="trail"
            style={{ width: `${100 * progress}%` }}
            onTransitionRun={() => setWalking(true)}
            onTransitionEnd={() => setWalking(false)}
            onTransitionCancel={() => setWalking(false)}
          >
            <div className={`corgi ${walking ? 'walking' : pose}`} />
          </div>
        </div>
        {complete && <div className="flower-trail">{[0, 1, 2, 3, 4].map((i) => <i key={i} />)}</div>}
        <div className={`seedling ${complete ? 'bloom' : stage}`}>
          {progress >= .75 && <img className="visitor" src={art(discovery.visitor)} alt="" />}
          <img className="plant" src={art(plant)} alt="" />
        </div>
      </div>
    </>
  );
}
