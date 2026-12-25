import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildLesson } from './buildLesson.ts';
import { exampleClasses } from './exampleClasses.ts';
import type { LessonRecord } from './lesson.ts';
import { reminderText } from './reminderText.ts';
import type { WeeklyClass } from './weeklyClass.ts';

/** What the reminder says about one chess lesson from January 11, due by January 17. */
const about = (record: Partial<LessonRecord>, today: string, needs: Partial<WeeklyClass> = {}) => {
  const saved = { notes: { journal: 'Openings' }, revisedOn: [], files: [], skip: null, ...record };
  return reminderText([buildLesson({ ...exampleClasses.chess, ...needs }, '2030-01-11', saved, today)], [], today);
};

test('says nothing when nothing is waiting', () => {
  assert.equal(reminderText([], [], '2030-01-11'), null);
});

test('names each practice that is still empty', () => {
  assert.equal(reminderText([], ['Piano'], '2030-12-25'), 'Enter today’s Piano.');
  assert.equal(reminderText([], ['Piano', 'Reading'], '2030-12-25'), 'Enter today’s Piano and Reading.');
});

test('asks for revising only once waiting another day would be too late', () => {
  assert.equal(about({}, '2030-01-15'), null);
  assert.match(about({}, '2030-01-16') ?? '', /revising tonight/);
  assert.equal(about({ revisedOn: ['2030-01-16'] }, '2030-01-16'), null);
  assert.match(about({ revisedOn: ['2030-01-16'] }, '2030-01-17') ?? '', /revising tonight/);
});

test('asks for revising earlier for a class that needs more days of it', () => {
  assert.equal(about({}, '2030-01-14', { revisions: 3 }), null);
  assert.match(about({}, '2030-01-15', { revisions: 3 }) ?? '', /revising tonight/);
  assert.match(about({}, '2030-01-13', { revisions: 5 }) ?? '', /revising tonight/);
  assert.equal(about({ revisedOn: ['2030-01-12'] }, '2030-01-17', { revisions: 1 }), null);
});

test('ignores skipped lessons', () => {
  assert.equal(about({ notes: {}, skip: { by: 'lesson' } }, '2030-01-16'), null);
});

test('asks only for what a class needs', () => {
  const lastDay = '2030-01-17';
  assert.doesNotMatch(about({ notes: {} }, lastDay, { journal: false }) ?? '', /journaled/);
  assert.doesNotMatch(about({ notes: {} }, lastDay, { revisions: 0 }) ?? '', /revising/);
  assert.equal(about({ notes: {} }, lastDay, { journal: false, revisions: 0 }), null);
});
