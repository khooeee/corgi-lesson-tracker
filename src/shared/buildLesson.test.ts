import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildLesson } from './buildLesson.ts';
import { exampleClasses } from './exampleClasses.ts';
import type { LessonRecord } from './lesson.ts';

const nothing: LessonRecord = { journal: '', revisedOn: [], files: [], skip: null };
const progress = (id: keyof typeof exampleClasses, date: string, record: Partial<LessonRecord>, today: string) =>
  buildLesson(exampleClasses[id], date, { ...nothing, ...record }, today).progress;

test('a lesson is done with a journal, two revision days and its recording', () => {
  const record = {
    journal: 'Glazes',
    revisedOn: ['2030-01-08', '2030-01-09'],
    files: [{ id: 1, kind: 'recording' as const, name: 'class.mp4' }],
  };
  const state = (changes: Partial<LessonRecord>) =>
    progress('pottery', '2030-01-07', { ...record, ...changes }, '2030-01-09').state;
  assert.equal(state({}), 'done');
  assert.equal(state({ files: [] }), 'open');
  assert.equal(state({ revisedOn: ['2030-01-08'] }), 'open');
  assert.equal(state({ journal: ' ' }), 'open');
});

test('a journal page counts as journaling', () => {
  const files = [{ id: 1, kind: 'journal' as const, name: 'page.pdf' }];
  assert.equal(progress('chess', '2030-01-11', { files }, '2030-01-11').journaled, true);
});

test('a lesson turns late once its next class comes round', () => {
  assert.equal(progress('chess', '2030-01-11', {}, '2030-01-10').state, 'upcoming');
  assert.equal(progress('chess', '2030-01-11', {}, '2030-01-17').state, 'open');
  assert.equal(progress('chess', '2030-01-11', {}, '2030-01-18').state, 'late');
});

test('an upload is only missing once it is out', () => {
  assert.equal(progress('pottery', '2030-01-07', {}, '2030-01-07').upload, 'missing');
  assert.equal(progress('drums', '2030-01-09', {}, '2030-01-09').upload, 'later');
  assert.equal(progress('drums', '2030-01-09', {}, '2030-01-10').upload, 'missing');
  assert.equal(progress('chess', '2030-01-11', {}, '2030-01-11').upload, 'none');
});

test('a skipped lesson is never late', () => {
  assert.equal(progress('chess', '2030-01-11', { skip: { by: 'lesson' } }, '2030-03-01').state, 'skipped');
});
