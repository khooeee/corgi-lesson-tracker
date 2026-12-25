import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { PracticeDetails } from '../../shared/practice.ts';
import { practiceTotal } from '../../shared/practiceTotal.ts';
import { openDatabase } from '../db/openDatabase.ts';
import { Stores } from '../db/Stores.ts';
import { cleanPractice } from './cleanPractice.ts';
import { editPractice } from './editPractice.ts';
import { practicesToEnter } from './practicesToEnter.ts';
import { readPracticeWeek } from './readPracticeWeek.ts';
import { removePractice } from './removePractice.ts';
import { setPracticeDay } from './setPracticeDay.ts';

const monday = '2030-01-07';
const today = '2030-01-10';
const PIANO = 1;
const READING = 2;

/** Piano in minutes and reading with a tick, both from Tuesday, on a Thursday. */
function newStores() {
  const stores = new Stores(openDatabase(':memory:'));
  const add = (details: PracticeDetails) => stores.practices.add(cleanPractice(details));
  add({ name: ' Piano ', tracks: 'minutes', startsOn: '2030-01-08' });
  add({ name: 'Reading', tracks: 'tick', startsOn: '2030-01-08' });
  const set = (id: number, date: string, amount: number | null) => setPracticeDay(stores, id, date, amount, today);
  const names = (week = monday, now = today) => readPracticeWeek(stores, week, now).map(({ practice }) => practice.name);
  const states = (id: number, now = today) =>
    readPracticeWeek(stores, monday, now).find(({ practice }) => practice.id === id)?.days.map(({ state }) => state);
  return { stores, set, names, states };
}

test('each practice counts every day from its first, and zero minutes is a miss', () => {
  const { stores, set, names, states } = newStores();
  set(PIANO, '2030-01-08', 30);
  set(PIANO, '2030-01-08', 45);
  set(PIANO, '2030-01-09', 0);
  set(READING, '2030-01-09', 1);
  set(READING, today, 1);
  assert.deepEqual(names(), ['Piano', 'Reading']);
  assert.deepEqual(states(PIANO), ['off', 'done', 'missed', 'today', 'upcoming', 'upcoming', 'upcoming']);
  assert.deepEqual(states(READING), ['off', 'missed', 'done', 'done', 'upcoming', 'upcoming', 'upcoming']);
  assert.deepEqual(readPracticeWeek(stores, monday, today).map(practiceTotal), ['45 min', '2 days']);
  assert.deepEqual(names('2029-12-31'), []);
});

test('only what fits the practice and the day can be entered', () => {
  const { set } = newStores();
  assert.throws(() => set(PIANO, '2030-01-11', 30), /hasn’t happened/);
  assert.throws(() => set(PIANO, '2030-01-07', 30), /isn’t practiced on that day/);
  assert.throws(() => set(PIANO, today, 1.5), /whole minutes/);
  assert.throws(() => set(READING, today, 30), /only takes a tick/);
  assert.throws(() => set(3, today, 30), /no such practice/);
});

test('the reminder asks for what is empty today', () => {
  const { stores, set } = newStores();
  assert.deepEqual(practicesToEnter(stores, today), ['Piano', 'Reading']);
  assert.deepEqual(practicesToEnter(stores, monday), []);
  set(PIANO, today, 0);
  set(READING, today, 1);
  assert.deepEqual(practicesToEnter(stores, today), []);
  set(READING, today, null);
  assert.deepEqual(practicesToEnter(stores, today), ['Reading']);
});

test('editing changes the name and first day, but never hides something entered', () => {
  const { stores, set, names, states } = newStores();
  set(PIANO, '2030-01-09', 30);
  editPractice(stores, PIANO, { name: ' Violin ', startsOn: '2030-01-09' });
  assert.deepEqual(names(), ['Violin', 'Reading']);
  assert.deepEqual(states(PIANO)?.slice(0, 4), ['off', 'off', 'done', 'today']);
  assert.throws(() => editPractice(stores, PIANO, { name: 'Violin', startsOn: today }), /Wed, Jan 9/);
  assert.throws(() => editPractice(stores, PIANO, { name: ' ', startsOn: '2030-01-09' }), /Enter a name/);
  editPractice(stores, PIANO, { name: 'Violin', startsOn: monday });
  assert.deepEqual(states(PIANO)?.slice(0, 4), ['missed', 'missed', 'done', 'today']);
});

test('a removed practice stops from today and keeps its earlier days', () => {
  const { stores, set, names, states } = newStores();
  set(PIANO, '2030-01-09', 30);
  set(PIANO, today, 20);
  removePractice(stores, PIANO, today);
  assert.deepEqual(states(PIANO), ['off', 'missed', 'done', 'off', 'off', 'off', 'off']);
  assert.equal(stores.practices.amountOn(PIANO, today), null);
  assert.deepEqual(practicesToEnter(stores, today), ['Reading']);
  assert.deepEqual(names('2030-01-14'), ['Reading']);
  assert.throws(() => set(PIANO, today, 20), /isn’t practiced on that day/);
  assert.throws(() => removePractice(stores, PIANO, '2030-01-14'), /already removed/);
  assert.throws(() => editPractice(stores, PIANO, { name: 'Piano', startsOn: '2030-01-10' }), /Wed, Jan 9/);
  set(PIANO, '2030-01-09', null);
  assert.throws(() => editPractice(stores, PIANO, { name: 'Piano', startsOn: today }), /after this practice was removed/);
});

test('a practice removed on its first day is gone, and its id is not used again', () => {
  const { stores, set, names } = newStores();
  editPractice(stores, READING, { name: 'Reading', startsOn: today });
  set(READING, today, 1);
  removePractice(stores, READING, today);
  assert.deepEqual(names(), ['Piano']);
  stores.practices.add({ name: 'Spelling', tracks: 'tick', startsOn: today });
  assert.deepEqual(stores.practices.all().map(({ id }) => id), [PIANO, 3]);
  assert.equal(stores.practices.amountOn(3, today), null);
});
