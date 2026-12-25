import assert from 'node:assert/strict';
import { test } from 'node:test';
import { exampleClasses } from '../testing/exampleClasses.ts';
import { classProblem } from './classProblem.ts';
import type { ClassDetails } from './weeklyClass.ts';

const problem = (change: Partial<ClassDetails>) => classProblem({ ...exampleClasses.pottery, ...change });

test('times are optional, but an end needs an earlier start', () => {
  assert.equal(problem({}), null);
  assert.equal(problem({ startsAt: null, endsAt: null }), null);
  assert.equal(problem({ endsAt: null }), null);
  assert.match(problem({ startsAt: null }) ?? '', /start time/);
  assert.match(problem({ endsAt: '09:00' }) ?? '', /after the start/);
  assert.match(problem({ startsAt: '29:00', endsAt: null }) ?? '', /times/);
});

test('a class needs a name and a real first day', () => {
  assert.match(problem({ name: ' ' }) ?? '', /name/);
  assert.match(problem({ startsOn: '' }) ?? '', /first day/);
});

test('a class can need no revising, or up to five days of it', () => {
  for (const revisions of [0, 1, 5]) assert.equal(problem({ revisions }), null);
  for (const revisions of [-1, 1.5, 6]) assert.match(problem({ revisions }) ?? '', /revising/);
});
