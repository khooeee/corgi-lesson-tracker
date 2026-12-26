import type { GardenPage } from '../../../shared/week.ts';
import { adventures } from './adventures.ts';

const seasons = ['Winter', 'Spring', 'Summer', 'Autumn'];

function episodes(season: string) {
  return adventures[season].flatMap(({ episodes, ...adventure }) =>
    episodes.map(([visitor, story]) => ({ ...adventure, visitor, story, season })),
  );
}

const stories = seasons.map(episodes);

/** Follow the Monday's season. Each season picks up where it left off, even after a long break. */
export function discoveries(pages: GardenPage[], monday: string) {
  const next = seasons.map(() => 0);
  const friends: string[] = [];
  function reveal(page: GardenPage, plot: number) {
    const season = Math.floor(Number(page.monday.slice(5, 7)) / 3) % 4;
    const book = stories[season];
    const index = next[season]++;
    const episode = book[index % book.length];
    // A returning friend joins the scene. Later discoveries never change this page.
    const guests = friends.filter((friend) => friend !== episode.visitor);
    const guest = guests.length ? guests[plot % guests.length] : undefined;
    if (!friends.includes(episode.visitor)) friends.push(episode.visitor);
    return { ...page, ...episode, guest, plot };
  }
  const earned = pages.map(reveal);
  // Peek at the next visitor without adding a page for a partially finished week.
  const walk = earned.find((page) => page.monday === monday) ?? reveal({ monday, classes: 0 }, earned.length);
  return { earned, walk };
}

export type Discovery = ReturnType<typeof discoveries>['walk'];
