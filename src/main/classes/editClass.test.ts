import assert from 'node:assert/strict';
import { test } from 'node:test';
import { exampleClasses } from '../../shared/exampleClasses.ts';
import { lessonsBetween } from '../../shared/lessonsBetween.ts';
import type { ClassDetails } from '../../shared/weeklyClass.ts';
import { openDatabase } from '../db/openDatabase.ts';
import { Stores } from '../db/Stores.ts';
import { changeClass } from './changeClass.ts';
import { editClass } from './editClass.ts';

const { pottery } = exampleClasses;

/** Pottery is on Mondays from January 7. */
function newStores() {
  const stores = new Stores(openDatabase(':memory:'));
  stores.classes.add(pottery);
  const edit = (date: string, change: Partial<ClassDetails>, from = date) => {
    const now = lessonsBetween(stores.classes.all(), date, date)[0].weeklyClass;
    editClass(stores, { classId: 'pottery', date }, { ...now, ...change }, from);
  };
  const lessons = () => lessonsBetween(stores.classes.all(), '2030-01-01', '2030-02-03');
  const days = () => lessons().map(({ date }) => date.slice(5));
  return { stores, edit, lessons, days };
}

test('a new day starts in the chosen week and leaves earlier weeks alone', () => {
  const { edit, days } = newStores();
  edit('2030-01-14', { weekday: 4 }, '2030-01-23');
  assert.deepEqual(days(), ['01-07', '01-14', '01-24', '01-31']);
});

test('a new name and time show in every week', () => {
  const { edit, lessons } = newStores();
  edit('2030-01-14', { weekday: 4 });
  edit('2030-01-31', { name: ' Ceramics ', startsAt: '11:00', endsAt: null });
  assert.equal(lessons().length, 4);
  for (const { weeklyClass } of lessons()) {
    assert.deepEqual([weeklyClass.name, weeklyClass.startsAt, weeklyClass.endsAt], ['Ceramics', '11:00', null]);
  }
});

test('a new upload keeps a day that changes in a later week', () => {
  const { edit, days, lessons } = newStores();
  edit('2030-01-28', { weekday: 4 });
  edit('2030-01-14', { upload: undefined });
  assert.deepEqual(days(), ['01-07', '01-14', '01-21', '01-31']);
  assert.deepEqual(lessons().map(({ weeklyClass }) => weeklyClass.upload?.kind), ['recording', undefined, undefined, undefined]);
});

test('what a class needs changes from the chosen week, one choice at a time', () => {
  const { edit, lessons } = newStores();
  edit('2030-01-28', { revise: false });
  edit('2030-01-14', { journal: false }, '2030-01-21');
  assert.deepEqual(
    lessons().map(({ weeklyClass: { journal, revise, upload } }) => [journal, revise, upload?.kind]),
    [[true, true, 'recording'], [true, true, 'recording'], [false, true, 'recording'], [false, false, 'recording']],
  );
});

test('the first day can move either way, also after the class changed its day', () => {
  const { edit, days, lessons } = newStores();
  edit('2030-01-21', { weekday: 4 });
  edit('2030-01-24', { startsOn: '2030-01-01' });
  assert.deepEqual(days(), ['01-07', '01-14', '01-24', '01-31']);
  edit('2030-01-24', { startsOn: '2030-01-22' });
  assert.deepEqual(days(), ['01-24', '01-31']);
  assert.equal(lessons()[0].weeklyClass.startsOn, '2030-01-22');
});

test('a removed class keeps its earlier weeks', () => {
  const { stores, days, edit } = newStores();
  const remove = () => changeClass(stores, 'pottery', () => stores.classes.remove('pottery', '2030-01-21'));
  remove();
  assert.deepEqual(days(), ['01-07', '01-14']);
  assert.throws(remove, /already ended/);
  assert.throws(() => edit('2030-01-14', { startsOn: '2030-02-01' }), /after this class ends/);
  assert.deepEqual(days(), ['01-07', '01-14']);
});

test('a change that would hide saved work is refused and changes nothing', () => {
  const { stores, edit, days, lessons } = newStores();
  stores.lessons.addRevision({ classId: 'pottery', date: '2030-01-14' }, '2030-01-15');
  assert.throws(() => edit('2030-01-14', { name: 'Ceramics', weekday: 4 }), /Mon, Jan 14/);
  assert.throws(() => edit('2030-01-14', { startsOn: '2030-01-15' }), /Mon, Jan 14/);
  assert.throws(() => changeClass(stores, 'pottery', () => stores.classes.remove('pottery', '2030-01-14')), /Mon, Jan 14/);
  assert.equal(lessons()[0].weeklyClass.name, 'Pottery');
  edit('2030-01-14', { weekday: 4 }, '2030-01-21');
  assert.deepEqual(days(), ['01-07', '01-14', '01-24', '01-31']);
});
