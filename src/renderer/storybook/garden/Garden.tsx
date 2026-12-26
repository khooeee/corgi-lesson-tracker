import corgi from '../art/step.webp';
import { art } from './art';
import type { Discovery } from './discoveries';
import { pageDate } from './pageDate';

// Two banks along the winding path. Fill from the middle out before opening another clearing.
const plots = [
  [32, 60], [62, 60], [16, 80], [81, 80], [13, 43], [85, 43],
  [33, 90], [65, 90], [48, 41], [69, 40], [30, 37], [87, 61],
];

interface Props {
  pages: Discovery[];
  current?: Discovery;
  onSelect: (monday: string) => void;
  onRead: (page: Discovery) => void;
}

export function Garden({ pages, current, onSelect, onRead }: Props) {
  const clearing = Math.floor((current?.plot ?? 0) / plots.length);
  const start = clearing * plots.length;
  const visible = pages.slice(start, start + plots.length);
  const last = Math.ceil(pages.length / plots.length);
  return (
    <>
      <div className="cottage-garden">
        <img className="gardener" src={corgi} alt="" />
        {!current && <img className="first-seed" src={art('seed')} alt="" />}
        {visible.map((page, i) => {
          const [x, y] = plots[i];
          const label = `${page.name} with ${page.visitor} · ${pageDate(page)}`;
          return (
            <button
              key={page.monday}
              className="plot"
              title={label}
              aria-label={`Read ${page.title}: ${label}`}
              aria-current={page === current}
              style={{ left: `${x}%`, top: `${y}%`, zIndex: y }}
              onClick={() => onRead(page)}
            >
              {page.plant === 'lilies' && <img className="pond" src={art('pool')} alt="" />}
              <img className="plant" src={art(page.plant)} alt="" />
              <img className="visitor" src={art(page.visitor)} alt="" />
            </button>
          );
        })}
      </div>
      <footer>
        {last > 1 && <button disabled={!start} onClick={() => onSelect(pages[start - 1].monday)}>‹ Previous clearing</button>}
        <p aria-live="polite">
          {last > 1 && `Clearing ${clearing + 1} of ${last} · `}
          {current ? 'Choose a plant or a friend to read their story.' : 'Finish a week of classes to see what grows here.'}
        </p>
        {last > 1 && (
          <button disabled={clearing + 1 === last} onClick={() => onSelect(pages[start + plots.length].monday)}>
            Next clearing ›
          </button>
        )}
      </footer>
    </>
  );
}
