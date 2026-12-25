import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addDays } from '../../shared/addDays.ts';
import { exampleClasses } from '../../shared/exampleClasses.ts';
import type { Lesson } from '../../shared/lesson.ts';
import { pianoStart } from '../../shared/pianoStart.ts';
import { openDatabase } from '../db/openDatabase.ts';
import { Stores } from '../db/Stores.ts';
import { checkLesson } from './checkLesson.ts';
import { readWeek } from './readWeek.ts';

const drums = { classId: 'drums', date: '2030-01-09' };
const find = (lessons: Lesson[]) => lessons.filter(({ classId, date }) => classId === drums.classId && date === drums.date);

function newStores(): Stores {
  const stores = new Stores(openDatabase(':memory:'));
  for (const weeklyClass of Object.values(exampleClasses)) stores.classes.add(weeklyClass);
  return stores;
}

test('what is saved for a lesson comes back with its week', () => {
  const stores = newStores();
  stores.lessons.saveJournal(drums, 'Paradiddles');
  stores.lessons.addRevision(drums, '2030-01-11');
  stores.lessons.addRevision(drums, '2030-01-10');
  stores.lessons.addRevision(drums, '2030-01-10');
  stores.lessons.addFile(drums, 'summary', 'class.pdf', 'files/class.pdf');
  const [lesson] = find(readWeek(stores, '2030-01-07', '2030-01-11').lessons);
  assert.equal(lesson.journal, 'Paradiddles');
  assert.deepEqual(lesson.revisedOn, ['2030-01-10', '2030-01-11']);
  assert.equal(lesson.progress.state, 'done');
});

test('last week’s lessons stay due until their next class, on the current week only', () => {
  const stores = newStores();
  assert.equal(find(readWeek(stores, '2030-01-14', '2030-01-15').stillDue).length, 1);
  assert.equal(find(readWeek(stores, '2030-01-14', '2030-01-16').stillDue).length, 0);
  assert.equal(find(readWeek(stores, '2030-01-21', '2030-01-15').stillDue).length, 0);
});

test('missing uploads stay on the list from any week until uploaded or skipped', () => {
  const stores = newStores();
  const missing = () => find(readWeek(stores, '2030-03-04', '2030-03-04').toUpload).length;
  assert.equal(missing(), 1);
  stores.lessons.setSkipped(drums, true);
  assert.equal(missing(), 0);
  stores.lessons.setSkipped(drums, false);
  stores.lessons.addFile(drums, 'summary', 'class.pdf', 'files/class.pdf');
  assert.equal(missing(), 0);
});

test('a holiday skips classes but not piano', () => {
  const stores = newStores();
  stores.holidays.add({ name: 'Ski week', from: '2030-02-18', to: '2030-02-21' });
  const week = readWeek(stores, '2030-02-18', '2030-02-25');
  const held = week.lessons.filter(({ progress }) => progress.state !== 'skipped');
  assert.deepEqual(held.map(({ classId }) => classId), ['chess']);
  assert.equal(week.piano.every(({ state }) => state === 'missed'), true);
});

test('piano counts every day once tracking starts, and zero minutes is a miss', () => {
  const stores = newStores();
  stores.piano.set(pianoStart, 30);
  stores.piano.set(pianoStart, 45);
  stores.piano.set(addDays(pianoStart, 1), 0);
  const { piano } = readWeek(stores, addDays(pianoStart, -1), addDays(pianoStart, 2));
  assert.deepEqual(piano.slice(0, 5).map(({ state }) => state), ['before', 'practiced', 'missed', 'today', 'upcoming']);
  assert.equal(piano[1].minutes, 45);
});

test('an empty timetable still opens, and only real lessons can be saved to', () => {
  const week = readWeek(new Stores(openDatabase(':memory:')), '2030-01-07', '2030-01-07');
  assert.deepEqual([week.lessons, week.toUpload, week.classesStart], [[], [], null]);
  const classes = newStores().classes.all();
  checkLesson(classes, drums);
  assert.throws(() => checkLesson(classes, { ...drums, date: '2030-01-10' }));
  assert.throws(() => checkLesson(classes, { ...drums, classId: '../drums' }));
});
