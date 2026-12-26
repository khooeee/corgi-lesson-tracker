import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { openDatabase } from '../src/main/db/openDatabase.ts';
import { Stores } from '../src/main/db/Stores.ts';
import { readWeek } from '../src/main/lessons/readWeek.ts';
import { adventures } from '../src/renderer/storybook/garden/adventures.ts';
import { discoveries } from '../src/renderer/storybook/garden/discoveries.ts';
import { previewPages } from '../src/renderer/storybook/preview/previewPages.ts';
import { addDays } from '../src/shared/addDays.ts';

const monday = '2026-05-11';
const details = { startsAt: null, endsAt: null, startsOn: monday, journal: true, revise: true, upload: false };

test('wait for the whole walk, including later classes but not revision, practice or optional marks', (t) => {
  const db = openDatabase(':memory:');
  t.after(() => db.close());
  const stores = new Stores(db);
  const week = () => readWeek(stores, monday, monday, {});
  stores.practices.add({ name: 'Piano', startsOn: monday, tracks: 'tick' });
  assert.deepEqual(week().garden, []);
  const optional = stores.classes.add({ ...details, name: 'Drawing', weekday: 1, journal: false });
  stores.lessons.setMarkedDone({ classId: optional, date: monday }, true);
  assert.deepEqual(week().garden, []);
  const classId = stores.classes.add({ ...details, name: 'Reading', weekday: 1 });
  const later = stores.classes.add({ ...details, name: 'Painting', weekday: 7 });
  stores.lessons.saveNotes({ classId, date: monday }, 'journal', 'A story');
  assert.deepEqual(week().garden, []);
  stores.lessons.setSkipped({ classId: later, date: addDays(monday, 6) }, true);
  assert.deepEqual(week().garden, [{ monday, classes: 1 }]);
  assert.deepEqual(week().garden, [{ monday, classes: 1 }]);
});

test('backfill completed weeks only; late work, holidays and edits never take away or shuffle pages', (t) => {
  const db = openDatabase(':memory:');
  t.after(() => db.close());
  const stores = new Stores(db);
  const classId = stores.classes.add({ ...details, name: 'Painting', weekday: 1, upload: true });
  const second = addDays(monday, 7);
  const third = addDays(monday, 14);
  const today = addDays(monday, 21);
  const week = () => readWeek(stores, today, today, {});
  stores.holidays.add({ name: 'Holiday', from: today, to: addDays(today, 6) });
  for (const date of [monday, second, third]) {
    stores.lessons.saveNotes({ classId, date }, 'journal', 'A picture');
    if (date !== second) stores.lessons.saveNotes({ classId, date }, 'content', 'A sketch');
  }
  const before = week().garden;
  assert.deepEqual(before.map((page) => page.monday), [monday, third]);
  const story = discoveries(before, third).walk;
  stores.lessons.saveNotes({ classId, date: second }, 'content', 'A lake');
  const after = week().garden;
  assert.deepEqual(after.map((page) => page.monday), [monday, third, second]);
  assert.deepEqual(discoveries(after, third).walk, story);
  stores.lessons.saveNotes({ classId, date: third }, 'content', '');
  assert.deepEqual(week().garden, after);
  assert.equal(week().unfinishedWeeks[0].monday, third);
});

test('each season resumes after gaps; a visitor can peek out before a page is earned', () => {
  const dates = [monday, '2026-06-01', '2026-10-05', '2026-12-28', '2027-01-04', '2027-03-01'];
  const pages = dates.map((monday) => ({ monday, classes: 2 }));
  const { earned, walk } = discoveries(pages, '2027-03-08');
  assert.deepEqual(earned.map((page) => page.season), ['Spring', 'Summer', 'Autumn', 'Winter', 'Winter', 'Spring']);
  assert.equal(earned[1].guest, earned[0].visitor);
  assert.notEqual(earned[0].story, earned[5].story);
  assert.equal(walk.classes, 0);
  assert.equal(discoveries([...pages, { monday: walk.monday, classes: 1 }], walk.monday).walk.visitor, walk.visitor);
});

test('the preview covers every adventure in order, including episodes beyond the sample year', () => {
  const { year, episodes, seasons, friends } = previewPages();
  assert.equal(year.length, 52);
  for (const [plot, page] of year.entries()) {
    assert.equal(page.plot, plot);
    assert.equal(page.monday, addDays(year[0].monday, plot * 7));
    assert.ok(episodes.includes(page));
  }
  assert.equal(episodes.length, 56);
  assert.equal(friends.size, 10);
  for (const [season, stories] of Object.entries(adventures)) {
    assert.deepEqual(
      seasons.get(season)?.map(({ visitor, story }) => [visitor, story]),
      stories.flatMap(({ episodes }) => episodes),
    );
  }
  for (const episode of episodes) assert.ok(friends.get(episode.visitor)?.includes(episode));
});

test('a full year of different illustrated episodes, with room for more years', () => {
  const pages = Array.from({ length: 160 }, (_, i) => ({ monday: addDays('2026-01-05', i * 7), classes: 4 }));
  const { earned } = discoveries(pages, monday);
  assert.equal(new Set(earned.slice(0, 52).map((page) => page.story)).size, 52);
  assert.equal(new Set(earned.map((page) => page.title)).size, 12);
  assert.equal(new Set(earned.map((page) => page.plot)).size, pages.length);
  for (const { plant, visitor } of earned) {
    for (const name of [plant, visitor]) {
      assert.ok(existsSync(new URL(`../src/renderer/storybook/art/garden/${name}.webp`, import.meta.url)), name);
    }
  }
});
