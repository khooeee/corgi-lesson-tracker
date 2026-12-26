import { useEffect, useRef, useState } from 'react';
import type { Discovery } from './discoveries';
import { Garden } from './Garden';
import { pageDate } from './pageDate';
import { Story } from './Story';
import './garden.css';

interface Props {
  pages: Discovery[];
  initial: 'garden' | 'book';
  monday: string;
  onVisit: (monday: string) => void;
  onClose: () => void;
}

/** Only opened by the reader. The weekly celebration never interrupts a lesson. */
export function GardenBook({ pages, initial, monday, onVisit, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { dialog.current?.showModal(); }, []);
  const [view, setView] = useState(initial);
  const [selected, select] = useState(() => pages.find((page) => page.monday === monday)?.monday ?? pages.at(-1)?.monday);
  const current = pages.find((page) => page.monday === selected) ?? pages.at(-1);
  const ordered = pages.toSorted((a, b) => a.monday.localeCompare(b.monday));
  const index = current ? ordered.indexOf(current) : -1;
  const garden = view === 'garden';

  return (
    <dialog
      className="garden-book"
      aria-label={garden ? 'My Garden' : 'My Storybook'}
      ref={dialog}
      onClose={onClose}
    >
      <header>
        <button aria-pressed={garden} onClick={() => setView('garden')}>My Garden</button>
        <button aria-pressed={!garden} onClick={() => setView('book')}>My Storybook</button>
        <span className="spacer" />
        <button className="plain" aria-label="Close" onClick={() => dialog.current?.close()}>✕</button>
      </header>
      {garden ? (
        <Garden
          pages={pages}
          current={current}
          onSelect={select}
          onRead={(page) => { select(page.monday); setView('book'); }}
        />
      ) : current ? (
        <>
          <Story page={current} date={pageDate(current)} onVisit={() => onVisit(current.monday)} />
          <footer>
            <button disabled={index === 0} onClick={() => select(ordered[index - 1].monday)}>‹ Previous page</button>
            <select aria-label="Go to page" value={current.monday} onChange={(event) => select(event.target.value)}>
              {ordered.map((page, i) => (
                <option key={page.monday} value={page.monday}>{i + 1} · {pageDate(page)} · {page.title}</option>
              ))}
            </select>
            <button disabled={index === ordered.length - 1} onClick={() => select(ordered[index + 1].monday)}>Next page ›</button>
          </footer>
        </>
      ) : (
        <div className="empty first-page">
          <h2>Once upon a time…</h2>
          <p>Finish a week of classes to discover the first story.</p>
        </div>
      )}
    </dialog>
  );
}
