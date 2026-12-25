import assert from 'node:assert/strict';
import { test } from 'node:test';
import { exampleClasses } from '../testing/exampleClasses.ts';
import { addDays } from './addDays.ts';
import { formatDay } from './formatDay.ts';
import { formatMinutes } from './formatMinutes.ts';
import { formatWeek } from './formatWeek.ts';
import { isDate } from './isDate.ts';
import { lessonsBetween } from './lessonsBetween.ts';
import { mondayOf } from './mondayOf.ts';

test('days cross years and clock changes', () => {
  assert.equal(addDays('2029-12-31', 1), '2030-01-01');
  assert.equal(addDays('2030-03-10', 1), '2030-03-11');
  assert.equal(mondayOf('2030-01-13'), '2030-01-07');
  assert.equal(mondayOf('2030-01-07'), '2030-01-07');
  assert.equal(formatDay('2030-01-07'), 'Mon, Jan 7');
});

test('a week is named by its first and last day', () => {
  // The spaces around the dash are thin ones.
  const plain = (monday: string) => formatWeek(monday).replace(/\s/g, ' ');
  assert.equal(plain('2030-01-07'), 'Jan 7 – 13');
  assert.equal(plain('2030-01-28'), 'Jan 28 – Feb 3');
});

test('only real days are accepted', () => {
  assert.equal(isDate('2030-02-28'), true);
  for (const bad of ['2030-02-30', '../../etc', '2030-1-4', null]) assert.equal(isDate(bad), false);
});

test('a week has each class once, and none before it starts', () => {
  const classes = Object.values(exampleClasses);
  const held = lessonsBetween(classes, '2030-01-07', '2030-01-13');
  assert.deepEqual(held.map(({ date }) => date), ['2030-01-07', '2030-01-09', '2030-01-11']);
  assert.equal(lessonsBetween(classes, '2029-12-24', '2030-01-06').length, 0);
});

test('minutes read as hours once there are enough', () => {
  assert.deepEqual([0, 45, 60, 125].map(formatMinutes), ['0 min', '45 min', '1h', '2h 5m']);
});
