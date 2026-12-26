import type { Lesson } from '../../shared/lesson.ts';
import { mondayOf } from '../../shared/mondayOf.ts';
import type { GardenPage } from '../../shared/week.ts';
import { weekProgress } from '../../shared/weekProgress.ts';
import type { Stores } from '../db/Stores.ts';

/** Backfill once, then only append. Finishing an older week mustn't rewrite a later story. */
export function growGarden(stores: Stores, lessons: Lesson[]): GardenPage[] {
  const pages = stores.garden.pages();
  const earned = new Set(pages.map(({ monday }) => monday));
  const additions: GardenPage[] = [];
  for (const [monday, week] of Map.groupBy(lessons, ({ date }) => mondayOf(date))) {
    if (earned.has(monday)) continue;
    const { complete, total } = weekProgress(week);
    if (complete) additions.push({ monday, classes: total });
  }
  if (additions.length) stores.transaction(() => {
    for (const page of additions) stores.garden.add(page);
  });
  return pages.concat(additions);
}
