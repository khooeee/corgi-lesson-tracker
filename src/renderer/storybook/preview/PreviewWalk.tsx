import { useEffect, useState } from 'react';
import { formatWeek } from '../../../shared/formatWeek';
import type { Discovery } from '../garden/discoveries';
import { WeekWalk } from '../WeekWalk';

interface Props {
  page: Discovery;
  done: number;
  onChange: (done: number) => void;
  onRead: () => void;
}

export function PreviewWalk({ page, done, onChange, onRead }: Props) {
  const [replay, setReplay] = useState(0);

  // Paint a fresh trail before advancing it, even if the previous replay is still in motion.
  useEffect(() => {
    if (!replay) return;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => onChange(page.classes));
    });
    return () => cancelAnimationFrame(frame);
  }, [replay, page.classes, onChange]);

  const percent = done * 100 / page.classes;
  return (
    <>
      <div className="week-header">
        <div className="week-tools"><h1>{formatWeek(page.monday)}</h1></div>
        <WeekWalk
          key={replay}
          done={done}
          total={page.classes}
          discovery={{ ...page, classes: 0 }}
          onRead={onRead}
        />
      </div>
      <div className="preview-controls">
        <label>
          Progress · {percent}%
          <input
            type="range" min={0} max={page.classes} value={done} aria-valuetext={`${percent}%`}
            onChange={(event) => onChange(event.target.valueAsNumber)}
          />
        </label>
        <button onClick={() => { onChange(0); setReplay((id) => id + 1); }}>Replay celebration</button>
      </div>
    </>
  );
}
