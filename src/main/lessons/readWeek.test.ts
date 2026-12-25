import assert from 'node:assert/strict';
import { test } from 'node:test';
import { exampleClasses } from '../../shared/exampleClasses.ts';
import type { Lesson } from '../../shared/lesson.ts';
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
  stores.lessons.saveNotes(drums, 'journal', 'Paradiddles');
  stores.lessons.addRevision(drums, '2030-01-11');
  stores.lessons.addRevision(drums, '2030-01-10');
  stores.lessons.addRevision(drums, '2030-01-10');
  stores.lessons.addFile(drums, 'content', 'class.pdf', 'files/class.pdf');
  const [lesson] = find(readWeek(stores, '2030-01-07', '2030-01-11').lessons);
  assert.equal(lesson.notes.journal, 'Paradiddles');
  assert.deepEqual(lesson.revisedOn, ['2030-01-10', '2030-01-11']);
  assert.equal(lesson.progress.state, 'done');
});

test('last week’s lessons stay due until their next class, on the current week only', () => {
  const stores = newStores();
  assert.equal(find(readWeek(stores, '2030-01-14', '2030-01-15').stillDue).length, 1);
  assert.equal(find(readWeek(stores, '2030-01-14', '2030-01-16').stillDue).length, 0);
  assert.equal(find(readWeek(stores, '2030-01-21', '2030-01-15').stillDue).length, 0);
  stores.lessons.saveNotes(drums, 'journal', 'Paradiddles');
  stores.lessons.saveNotes(drums, 'content', 'Rolls');
  const onlyRevising = readWeek(stores, '2030-01-14', '2030-01-16');
  assert.equal(find(onlyRevising.stillDue).length, 0);
  assert.equal(onlyRevising.unfinishedWeeks[0].unfinished, 3);
});

test('a lesson that only misses its upload is still due, until it is uploaded', () => {
  const stores = newStores();
  const stillDue = () => find(readWeek(stores, '2030-01-14', '2030-01-15').stillDue).length;
  stores.lessons.saveNotes(drums, 'journal', 'Paradiddles');
  stores.lessons.addRevision(drums, '2030-01-10');
  stores.lessons.addRevision(drums, '2030-01-11');
  assert.equal(stillDue(), 1);
  stores.lessons.addFile(drums, 'content', 'class.pdf', 'files/class.pdf');
  assert.equal(stillDue(), 0);
});

test('a link counts as the upload, like a file', () => {
  const stores = newStores();
  const lesson = () => find(readWeek(stores, '2030-01-07', '2030-01-11').lessons)[0];
  assert.equal(lesson().progress.upload, 'missing');
  stores.lessons.addLink(drums, 'content', 'https://example.com/class?id=1');
  assert.equal(lesson().progress.upload, 'done');
  const [{ id, name, url }] = lesson().files;
  assert.deepEqual([name, url], ['example.com/class?id=1', 'https://example.com/class?id=1']);
  assert.deepEqual(stores.lessons.getFile(id), { name, url });
});

test('a holiday skips classes but not daily practice', () => {
  const stores = newStores();
  stores.practices.add({ name: 'Piano', tracks: 'minutes', startsOn: '2030-01-07' });
  stores.holidays.add({ name: 'Ski week', from: '2030-02-18', to: '2030-02-21' });
  const week = readWeek(stores, '2030-02-18', '2030-02-25');
  const held = week.lessons.filter(({ progress }) => progress.state !== 'skipped');
  assert.deepEqual(held.map(({ classId }) => classId), ['chess']);
  assert.equal(week.practices[0].days.every(({ state }) => state === 'missed'), true);
});

test('an empty timetable still opens, and only real lessons can be saved to', () => {
  const week = readWeek(new Stores(openDatabase(':memory:')), '2030-01-07', '2030-01-07');
  assert.deepEqual([week.lessons, week.classesStart], [[], null]);
  const classes = newStores().classes.all();
  checkLesson(classes, drums);
  assert.throws(() => checkLesson(classes, { ...drums, date: '2030-01-10' }));
  assert.throws(() => checkLesson(classes, { ...drums, classId: '../drums' }));
});
