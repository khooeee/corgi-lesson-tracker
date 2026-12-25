import assert from 'node:assert/strict';
import { test } from 'node:test';
import { emptyRecord } from '../testing/emptyRecord.ts';
import { exampleClasses } from '../testing/exampleClasses.ts';
import { buildLesson } from './buildLesson.ts';
import type { LessonRecord } from './lesson.ts';
import { progressItems } from './progressItems.ts';
import type { WeeklyClass } from './weeklyClass.ts';

/** The progress of one pottery lesson from January 7. */
const items = (record: Partial<LessonRecord>, today = '2030-01-09', needs: Partial<WeeklyClass> = {}) => {
  const saved = { ...emptyRecord, ...record };
  return progressItems(buildLesson({ ...exampleClasses.pottery, ...needs }, '2030-01-07', saved, today));
};

test('lists what is done and what is not', () => {
  assert.deepEqual(items({}), [
    { label: 'Lesson content', done: false },
    { label: 'Journal', done: false },
    { label: 'Revised 0 of 2', done: false },
  ]);
  assert.deepEqual(items({ notes: { journal: 'Glazes' }, revisedOn: ['2030-01-08'] }), [
    { label: 'Lesson content', done: false },
    { label: 'Journal', done: true },
    { label: 'Revised 1 of 2', done: false },
  ]);
  assert.deepEqual(
    items({ notes: { content: 'Slides', journal: 'Glazes' }, revisedOn: ['2030-01-08', '2030-01-09'] }),
    [
      { label: 'Lesson content', done: true },
      { label: 'Journal', done: true },
      { label: 'Revised 2 of 2', done: true },
    ],
  );
});

test('lists only what the class needs', () => {
  assert.deepEqual(items({}, '2030-01-09', { upload: false, revisions: 0 }), [{ label: 'Journal', done: false }]);
  assert.deepEqual(items({}, '2030-01-09', { upload: false, journal: false, revisions: 3 }), [
    { label: 'Revised 0 of 3', done: false },
  ]);
  assert.deepEqual(items({}, '2030-01-09', { upload: false, journal: false, revisions: 0 }), []);
});

test('lists nothing before the class or when it is skipped, and still lists it when late', () => {
  assert.deepEqual(items({}, '2030-01-06'), []);
  assert.deepEqual(items({ skip: { by: 'lesson' } }), []);
  assert.equal(items({}, '2030-01-14').length, 3);
});
