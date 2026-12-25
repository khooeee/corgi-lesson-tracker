import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildLesson } from './buildLesson.ts';
import { exampleClasses } from './exampleClasses.ts';
import type { LessonPart, LessonRecord } from './lesson.ts';
import type { WeeklyClass } from './weeklyClass.ts';

const nothing: LessonRecord = { notes: {}, revisedOn: [], files: [], skip: null };
const progress = (id: keyof typeof exampleClasses, date: string, record: Partial<LessonRecord>, today: string) =>
  buildLesson(exampleClasses[id], date, { ...nothing, ...record }, today).progress;

test('a lesson is done with a journal, two revision days and its content', () => {
  const record: Partial<LessonRecord> = {
    notes: { journal: 'Glazes' },
    revisedOn: ['2030-01-08', '2030-01-09'],
    files: [{ id: 1, part: 'content', name: 'class.mp4' }],
  };
  const state = (changes: Partial<LessonRecord>) =>
    progress('pottery', '2030-01-07', { ...record, ...changes }, '2030-01-09').state;
  assert.equal(state({}), 'done');
  assert.equal(state({ files: [] }), 'open');
  assert.equal(state({ revisedOn: ['2030-01-08'] }), 'open');
  assert.equal(state({ notes: { journal: ' ' } }), 'open');
});

test('notes, a file or a link each count as the journal or the upload, for their own part only', () => {
  const ways = (part: LessonPart): Partial<LessonRecord>[] => [
    { notes: { [part]: 'Rolls' } },
    { files: [{ id: 1, part, name: 'page.pdf' }] },
    { files: [{ id: 1, part, name: 'example.com/a', url: 'https://example.com/a' }] },
  ];
  const drums = (record: Partial<LessonRecord>) => {
    const { journaled, upload } = progress('drums', '2030-01-09', record, '2030-01-09');
    return [journaled, upload];
  };
  for (const record of ways('journal')) assert.deepEqual(drums(record), [true, 'missing']);
  for (const record of ways('content')) assert.deepEqual(drums(record), [false, 'done']);
  for (const record of ways('2030-01-10')) assert.deepEqual(drums(record), [false, 'missing']);
});

test('a lesson turns late once its next class comes round', () => {
  assert.equal(progress('chess', '2030-01-11', {}, '2030-01-10').state, 'upcoming');
  assert.equal(progress('chess', '2030-01-11', {}, '2030-01-17').state, 'open');
  assert.equal(progress('chess', '2030-01-11', {}, '2030-01-18').state, 'late');
});

test('revising has no deadline, so a lesson that only needs revising never turns late', () => {
  const state = (id: 'chess' | 'drums', record: Partial<LessonRecord>) => progress(id, '2030-01-09', record, '2030-03-01').state;
  const notes = { journal: 'Openings' };
  assert.equal(state('chess', { notes }), 'open');
  assert.equal(state('chess', { notes, revisedOn: ['2030-02-27', '2030-02-28'] }), 'done');
  assert.equal(state('drums', { notes }), 'late');
  assert.equal(state('drums', { notes: { ...notes, content: 'Rolls' } }), 'open');
});

test('an upload is missing from the day of the class', () => {
  assert.equal(progress('drums', '2030-01-09', {}, '2030-01-08').upload, 'later');
  assert.equal(progress('drums', '2030-01-09', {}, '2030-01-09').upload, 'missing');
  assert.equal(progress('chess', '2030-01-11', {}, '2030-01-11').upload, 'none');
});

test('a skipped lesson is never late', () => {
  assert.equal(progress('chess', '2030-01-11', { skip: { by: 'lesson' } }, '2030-03-01').state, 'skipped');
});

test('only what a class needs counts', () => {
  const state = (needs: Partial<WeeklyClass>, record: Partial<LessonRecord>, today = '2030-01-12') =>
    buildLesson({ ...exampleClasses.chess, ...needs }, '2030-01-11', { ...nothing, ...record }, today).progress.state;
  assert.equal(state({ revisions: 0 }, {}), 'open');
  assert.equal(state({ revisions: 0 }, { notes: { journal: 'Openings' } }), 'done');
  assert.equal(state({ journal: false }, { notes: { journal: 'Openings' } }), 'open');
  assert.equal(state({ journal: false }, { revisedOn: ['2030-01-12', '2030-01-13'] }), 'done');
  assert.equal(state({ journal: false, revisions: 0, upload: true }, {}), 'open');
  assert.equal(state({ journal: false, revisions: 1 }, { revisedOn: ['2030-01-12'] }), 'done');
  assert.equal(state({ journal: false, revisions: 3 }, { revisedOn: ['2030-01-12', '2030-01-13'] }), 'open');
});

test('a class that needs nothing is never due, done or late, but can be skipped', () => {
  const state = (record: Partial<LessonRecord>, today: string) =>
    buildLesson({ ...exampleClasses.chess, journal: false, revisions: 0 }, '2030-01-11', { ...nothing, ...record }, today)
      .progress.state;
  assert.equal(state({}, '2030-01-10'), 'none');
  assert.equal(state({ notes: { journal: 'Openings' } }, '2030-01-11'), 'none');
  assert.equal(state({}, '2030-03-01'), 'none');
  assert.equal(state({ skip: { by: 'lesson' } }, '2030-01-11'), 'skipped');
});
