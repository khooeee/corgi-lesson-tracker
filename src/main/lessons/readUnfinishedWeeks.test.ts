import assert from 'node:assert/strict';
import { test } from 'node:test';
import { exampleClasses } from '../../shared/exampleClasses.ts';
import { openDatabase } from '../db/openDatabase.ts';
import { Stores } from '../db/Stores.ts';
import { readUnfinishedWeeks } from './readUnfinishedWeeks.ts';

function newStores(): Stores {
  const stores = new Stores(openDatabase(':memory:'));
  for (const weeklyClass of Object.values(exampleClasses)) stores.classes.add(weeklyClass);
  return stores;
}

test('earlier weeks are listed with their late and still due classes, and the current week is not', () => {
  const stores = newStores();
  assert.deepEqual(readUnfinishedWeeks(stores, '2030-01-07', '2030-01-13'), []);
  assert.deepEqual(readUnfinishedWeeks(stores, '2030-01-21', '2030-01-22'), [
    { monday: '2030-01-07', unfinished: 3 },
    { monday: '2030-01-14', unfinished: 3 },
  ]);
});

test('a later week also lists the current one with its classes so far, and an earlier week lists the same as the current one', () => {
  const stores = newStores();
  assert.deepEqual(readUnfinishedWeeks(stores, '2030-01-28', '2030-01-16'), [
    { monday: '2030-01-07', unfinished: 3 },
    { monday: '2030-01-14', unfinished: 2 },
  ]);
  assert.deepEqual(readUnfinishedWeeks(stores, '2030-01-07', '2030-01-16'), [{ monday: '2030-01-07', unfinished: 3 }]);
});

test('a week drops off once each class is done or skipped', () => {
  const stores = newStores();
  const chess = { classId: 'chess', date: '2030-01-11' };
  stores.lessons.setSkipped({ classId: 'pottery', date: '2030-01-07' }, true);
  stores.holidays.add({ name: 'Snow day', from: '2030-01-09', to: '2030-01-09' });
  assert.deepEqual(readUnfinishedWeeks(stores, '2030-01-14', '2030-01-15'), [{ monday: '2030-01-07', unfinished: 1 }]);
  stores.lessons.saveNotes(chess, 'journal', 'Forks');
  stores.lessons.addRevision(chess, '2030-01-12');
  stores.lessons.addRevision(chess, '2030-01-13');
  assert.deepEqual(readUnfinishedWeeks(stores, '2030-01-14', '2030-01-15'), []);
});

test('an empty timetable, and a class that needs nothing, leave no week unfinished', () => {
  const stores = new Stores(openDatabase(':memory:'));
  assert.deepEqual(readUnfinishedWeeks(stores, '2030-01-14', '2030-01-15'), []);
  stores.classes.add({ ...exampleClasses.chess, journal: false, revisions: 0 });
  assert.deepEqual(readUnfinishedWeeks(stores, '2030-01-14', '2030-01-15'), []);
});
