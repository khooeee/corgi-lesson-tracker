import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildLesson } from './buildLesson.ts';
import { exampleClasses } from './exampleClasses.ts';
import type { LessonRecord } from './lesson.ts';
import { outstandingWork } from './outstandingWork.ts';
import type { WeeklyClass } from './weeklyClass.ts';

/** What is outstanding for one pottery lesson from January 7. */
const work = (record: Partial<LessonRecord>, today = '2030-01-09', needs: Partial<WeeklyClass> = {}) => {
  const saved = { notes: {}, revisedOn: [], files: [], skip: null, ...record };
  return outstandingWork(buildLesson({ ...exampleClasses.pottery, ...needs }, '2030-01-07', saved, today));
};

test('lists only what is left', () => {
  assert.deepEqual(work({}), ['Upload lesson content', 'Journal', 'Revise (0 of 2 done)']);
  assert.deepEqual(work({ notes: { journal: 'Glazes' }, revisedOn: ['2030-01-08'] }), [
    'Upload lesson content',
    'Revise (1 of 2 done)',
  ]);
  assert.deepEqual(
    work({ notes: { content: 'Slides', journal: 'Glazes' }, revisedOn: ['2030-01-08', '2030-01-09'] }),
    [],
  );
});

test('lists only what the class needs', () => {
  assert.deepEqual(work({}, '2030-01-09', { upload: false, revisions: 0 }), ['Journal']);
  assert.deepEqual(work({}, '2030-01-09', { upload: false, journal: false, revisions: 3 }), ['Revise (0 of 3 done)']);
});

test('owes nothing before the class or when it is skipped, and still owes it when late', () => {
  assert.deepEqual(work({}, '2030-01-06'), []);
  assert.deepEqual(work({ skip: { by: 'lesson' } }), []);
  assert.equal(work({}, '2030-01-14').length, 3);
});
