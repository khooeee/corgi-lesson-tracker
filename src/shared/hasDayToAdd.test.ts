import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hasDayToAdd } from './hasDayToAdd.ts';

test('a day can be added while one since the class is not revised', () => {
  assert.equal(hasDayToAdd({ date: '2027-01-04', revisedOn: [] }, '2027-01-05'), true);
  assert.equal(hasDayToAdd({ date: '2027-01-04', revisedOn: ['2027-01-06'] }, '2027-01-06'), true);
});

test('no day can be added once every day since the class is revised', () => {
  assert.equal(hasDayToAdd({ date: '2027-01-04', revisedOn: ['2027-01-05', '2027-01-06'] }, '2027-01-06'), false);
});

test('the day of the class does not count', () => {
  assert.equal(hasDayToAdd({ date: '2027-01-04', revisedOn: [] }, '2027-01-04'), false);
});
