import flowers from '../art/flowers.webp';
import step from '../art/step.webp';
import trot from '../art/trot.webp';
import { art } from './art';
import type { Discovery } from './discoveries';

interface Props {
  page: Discovery;
  date: string;
  onVisit: () => void;
}

export function Story({ page, date, onVisit }: Props) {
  const { season, title, story, plant, name, visitor, guest, classes } = page;
  return (
    <article className="story" aria-live="polite">
      <div
        className="illustration"
        data-season={season}
        role="img"
        aria-label={`Corgi and ${visitor} by the ${name.toLowerCase()}${guest ? ` with ${guest}` : ''}`}
      >
        {plant === 'lilies' && <img className="pond" src={art('pool')} alt="" />}
        <img className="plant" src={art(plant)} alt="" />
        {guest && <img className="guest" src={art(guest)} alt="" />}
        <img className="hero" src={page.plot % 2 ? step : trot} alt="" />
        <img className="visitor" src={art(visitor)} alt="" />
        {season === 'Spring' && <img className="posy" src={flowers} alt="" />}
      </div>
      <div className="story-text">
        <strong>{season} · {date}</strong>
        <h2>{title}</h2>
        <p>{story}</p>
        <div className="keepsake"><img src={art(plant)} alt="" />{name} · {visitor}</div>
        <button onClick={onVisit}>Revisit week · {classes} {classes === 1 ? 'class' : 'classes'} completed</button>
      </div>
    </article>
  );
}
