import assert from 'node:assert/strict';
import { test } from 'node:test';
import { emptyRecord } from '../testing/emptyRecord.ts';
import { exampleClasses } from '../testing/exampleClasses.ts';
import { buildLesson } from './buildLesson.ts';
import type { LessonRecord } from './lesson.ts';
import { reminderText } from './reminderText.ts';
import type { WeeklyClass } from './weeklyClass.ts';

/** What the reminder says about one chess lesson from January 11, due by January 17. */
const about = (record: Partial<LessonRecord>, today: string, needs: Partial<WeeklyClass> = {}) => {
  const saved = { ...emptyRecord, notes: { journal: 'Openings' }, ...record };
  return reminderText([buildLesson({ ...exampleClasses.chess, ...needs }, '2030-01-11', saved, today)], []);
};

test('says nothing when nothing is waiting', () => {
  assert.equal(reminderText([], []), null);
});

test('names each practice that is still empty', () => {
  assert.equal(reminderText([], ['Piano']), 'Enter today’s Piano.');
  assert.equal(reminderText([], ['Piano', 'Reading']), 'Enter today’s Piano and Reading.');
});

test('never asks for revising, which has no deadline', () => {
  for (const today of ['2030-01-12', '2030-01-17', '2030-01-18']) assert.equal(about({}, today), null);
});

test('ignores skipped lessons', () => {
  assert.equal(about({ notes: {}, skip: { by: 'lesson' } }, '2030-01-16'), null);
});

test('asks only for what a class needs', () => {
  const lastDay = '2030-01-17';
  assert.equal(about({ notes: {} }, lastDay, { journal: false }), null);
  assert.match(about({ notes: {} }, lastDay, { revisions: 0 }) ?? '', /journaled/);
});
