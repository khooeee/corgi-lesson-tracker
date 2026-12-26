import { addDays } from '../../../shared/addDays.ts';
import { discoveries } from '../garden/discoveries.ts';

/** This fictional year has thirteen Mondays in each season. Follow it with one more
 * Monday per season so the reader can see all fourteen episodes, including the finales. */
export function previewPages() {
  const year = Array.from({ length: 52 }, (_, i) => addDays('2025-03-03', i * 7));
  const mondays = year.concat('2026-03-02', '2026-06-01', '2026-09-07', '2026-12-07');
  const { earned } = discoveries(mondays.map((monday) => ({ monday, classes: 20 })), year[0]);
  const seasons = Map.groupBy(earned, (page) => page.season);
  const episodes = [...seasons.values()].flat();
  const friends = Map.groupBy(episodes, (page) => page.visitor);
  return { year: earned.slice(0, year.length), seasons, episodes, friends };
}
