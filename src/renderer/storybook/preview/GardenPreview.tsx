import { useEffect, useRef, useState } from 'react';
import { art } from '../garden/art';
import type { Discovery } from '../garden/discoveries';
import { pageDate } from '../garden/pageDate';
import { Story } from '../garden/Story';
import { PreviewGarden } from './PreviewGarden';
import { previewPages } from './previewPages';
import { PreviewWalk } from './PreviewWalk';
import './preview.css';

const views = ['Weekly walk', 'Storybook', 'Garden', 'Friends'] as const;
type View = typeof views[number];

export function GardenPreview({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { dialog.current?.showModal(); }, []);
  const [{ year, seasons, episodes, friends }] = useState(previewPages);
  const [view, setView] = useState<View>('Weekly walk');
  const [appearance, setAppearance] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches ? 'Night' : 'Day');
  const [done, setDone] = useState(0);
  const [page, select] = useState(episodes[0]);
  const [weeks, setWeeks] = useState(12);
  const [plot, setPlot] = useState(weeks - 1);
  const index = episodes.indexOf(page);

  function read(story: Discovery) {
    select(story);
    setView('Storybook');
  }

  return (
    <dialog
      ref={dialog}
      className="garden-book garden-preview"
      aria-label="Garden preview"
      data-appearance={appearance}
      onClose={onClose}
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return;
        event.preventDefault();
        event.currentTarget.close();
      }}
    >
      <header>
        {views.map((name) => (
          <button key={name} aria-pressed={view === name} onClick={() => setView(name)}>{name}</button>
        ))}
        <span className="spacer" />
        <select aria-label="Appearance" value={appearance} onChange={(event) => setAppearance(event.target.value)}>
          <option>Day</option>
          <option>Night</option>
        </select>
        <button className="exit-preview" onClick={() => dialog.current?.close()}>Exit Preview</button>
      </header>
      {(view === 'Weekly walk' || view === 'Storybook') && (
        <div className="preview-controls">
          <select aria-label="Season" value={page.season} onChange={(event) => select(seasons.get(event.target.value)![0])}>
            {[...seasons.keys()].map((season) => <option key={season}>{season}</option>)}
          </select>
          <select aria-label="Adventure and episode" value={index} onChange={(event) => select(episodes[Number(event.target.value)])}>
            {seasons.get(page.season)!.map((episode, i) => (
              <option key={episode.monday} value={episodes.indexOf(episode)}>
                {i + 1} · {episode.title} · {episode.visitor}
              </option>
            ))}
          </select>
          <button aria-label="Previous episode" disabled={!index} onClick={() => select(episodes[index - 1])}>‹</button>
          <span>{index + 1} of {episodes.length}</span>
          <button aria-label="Next episode" disabled={index === episodes.length - 1} onClick={() => select(episodes[index + 1])}>›</button>
        </div>
      )}
      {view === 'Weekly walk' && <PreviewWalk page={page} done={done} onChange={setDone} onRead={() => read(page)} />}
      {view === 'Storybook' && (
        <Story page={page} date={pageDate(page)} onVisit={() => { setDone(page.classes); setView('Weekly walk'); }} />
      )}
      {view === 'Garden' && (
        <PreviewGarden
          year={year}
          weeks={weeks}
          plot={plot}
          onGrow={(count) => { setWeeks(count); setPlot(count - 1); }}
          onSelect={setPlot}
          onRead={(story) => { setPlot(story.plot); read(story); }}
        />
      )}
      {view === 'Friends' && (
        <div className="preview-friends">
          {[...friends].map(([friend, stories]) => (
            <button key={friend} onClick={() => read(stories[0])} title={`Read ${stories[0].title}`}>
              <img src={art(friend)} alt="" />
              {friend}
            </button>
          ))}
        </div>
      )}
      <p className="preview-note">Preview only · These weeks are fictional. Nothing here is saved.</p>
    </dialog>
  );
}
