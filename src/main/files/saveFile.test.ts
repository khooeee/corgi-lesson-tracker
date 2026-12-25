import assert from 'node:assert/strict';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { tempFolder } from '../../testing/tempFolder.ts';
import { LessonStore } from '../db/LessonStore.ts';
import { openDatabase } from '../db/openDatabase.ts';
import { saveFile } from './saveFile.ts';

const lesson = { classId: 'pottery', date: '2030-01-07' };

/** An empty data folder, and a file to add to it. */
function setUp(t: TestContext, name: string, text: string) {
  const root = tempFolder(t);
  const source = path.join(root, name);
  writeFileSync(source, text);
  return { root, store: new LessonStore(openDatabase(path.join(root, 'lessons.sqlite'))), source };
}

test('files are copied beside each other, and a failed copy leaves nothing', async (t) => {
  const { root, store, source } = setUp(t, 'class.mp4', 'video');

  await saveFile(root, store, lesson, 'content', source);
  await saveFile(root, store, lesson, 'content', source);
  await assert.rejects(saveFile(root, store, lesson, 'content', path.join(root, 'gone.mp4')));

  const { files } = store.read(lesson.date, lesson.date)(lesson);
  assert.deepEqual(files.map(({ name }) => name), ['class.mp4', 'class 2.mp4']);
  assert.deepEqual(readdirSync(path.join(root, 'files/pottery/2030-01-07')).sort(), ['class 2.mp4', 'class.mp4']);
  const saved = store.getFile(files[1].id);
  assert.ok('path' in saved);
  assert.equal(readFileSync(path.join(root, saved.path), 'utf8'), 'video');
});

test('a file for a revised day that is gone by then is not kept', async (t) => {
  const { root, store, source } = setUp(t, 'page.pdf', 'page');
  store.addRevision(lesson, '2030-01-08');

  const saving = saveFile(root, store, lesson, '2030-01-08', source);
  store.removeRevision(lesson, '2030-01-08');
  await assert.rejects(saving, /isn’t marked as revised/);
  assert.deepEqual(store.read(lesson.date, lesson.date)(lesson).files, []);
  assert.deepEqual(readdirSync(path.join(root, 'files/pottery/2030-01-07')), []);
});
