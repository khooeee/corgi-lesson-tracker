import type { Discovery } from '../garden/discoveries';
import { Garden } from '../garden/Garden';

interface Props {
  year: Discovery[];
  weeks: number;
  plot: number;
  onGrow: (count: number) => void;
  onSelect: (plot: number) => void;
  onRead: (page: Discovery) => void;
}

export function PreviewGarden({ year, weeks, plot, onGrow, onSelect, onRead }: Props) {
  return (
    <>
      <div className="preview-controls">
        <label>
          Completed weeks · {weeks}
          <input type="range" min={0} max={year.length} value={weeks} onChange={(event) => onGrow(event.target.valueAsNumber)} />
        </label>
        {[1, 4, 12, 26, 52].map((count) => (
          <button key={count} aria-pressed={count === weeks} onClick={() => onGrow(count)}>{count}</button>
        ))}
      </div>
      <Garden
        pages={year.slice(0, weeks)}
        current={year[plot]}
        onSelect={(monday) => onSelect(year.findIndex((page) => page.monday === monday))}
        onRead={onRead}
      />
    </>
  );
}
