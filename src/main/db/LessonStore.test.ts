import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { LessonPart } from '../../shared/lesson.ts';
import { checkPart } from '../lessons/checkPart.ts';
import { LessonStore } from './LessonStore.ts';
import { openDatabase } from './openDatabase.ts';

const drums = { classId: 'drums', date: '2030-01-09' };
const newStore = () => new LessonStore(openDatabase(':memory:'));
const read = (store: LessonStore) => store.read(drums.date, drums.date)(drums);

test('every part of a lesson keeps its own notes, files and links', () => {
  const store = newStore();
  store.addRevision(drums, '2030-01-10');
  const parts: LessonPart[] = ['content', 'journal', '2030-01-10'];
  for (const part of parts) {
    store.saveNotes(drums, part, `About ${part}`);
    store.addFile(drums, part, `${part}.pdf`, `files/${part}.pdf`);
    store.addLink(drums, part, `https://example.com/${part}`);
  }
  const { notes, files } = read(store);
  for (const part of parts) {
    assert.equal(notes[part], `About ${part}`);
    const names = files.filter((file) => file.part === part).map(({ name }) => name);
    assert.deepEqual(names, [`${part}.pdf`, `example.com/${part}`]);
    assert.deepEqual(store.filePaths(drums, part), [`files/${part}.pdf`]);
  }
});

test('clearing notes forgets them', () => {
  const store = newStore();
  store.saveNotes(drums, 'content', 'Rolls');
  store.saveNotes(drums, 'content', ' ');
  assert.deepEqual(read(store).notes, {});
  assert.deepEqual(store.daysWithWork('drums'), []);
});

test('removing a revised day removes what was added to it, and nothing else', () => {
  const store = newStore();
  for (const day of ['2030-01-10', '2030-01-11'] as const) {
    store.addRevision(drums, day);
    store.saveNotes(drums, day, 'Rolls');
    store.addLink(drums, day, 'https://example.com/a');
  }
  store.saveNotes(drums, 'journal', 'Paradiddles');
  store.removeRevision(drums, '2030-01-10');
  store.addRevision(drums, '2030-01-10');
  const { notes, files, revisedOn } = read(store);
  assert.deepEqual(revisedOn, ['2030-01-10', '2030-01-11']);
  assert.deepEqual(notes, { '2030-01-11': 'Rolls', journal: 'Paradiddles' });
  assert.deepEqual(files.map(({ part }) => part), ['2030-01-11']);
});

test('only a day he revised can be added to', () => {
  const store = newStore();
  checkPart(store, drums, 'journal');
  assert.throws(() => checkPart(store, drums, '2030-01-10'), /isn’t marked as revised/);
  store.addRevision(drums, '2030-01-10');
  checkPart(store, drums, '2030-01-10');
  assert.throws(() => store.saveNotes(drums, 'homework' as LessonPart, 'Rolls'), /CHECK/);
});
