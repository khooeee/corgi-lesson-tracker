import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { openDatabase } from '../db/openDatabase.ts';
import { LessonStore } from '../db/LessonStore.ts';
import { saveFile } from './saveFile.ts';

test('files are copied beside each other, and a failed copy leaves nothing', async (t) => {
  const root = mkdtempSync(path.join(tmpdir(), 'corgi-'));
  t.after(() => rmSync(root, { recursive: true }));
  const store = new LessonStore(openDatabase(path.join(root, 'lessons.sqlite')));
  const lesson = { classId: 'pottery', date: '2030-01-07' };
  const source = path.join(root, 'class.mp4');
  writeFileSync(source, 'video');

  await saveFile(root, store, lesson, 'recording', source);
  await saveFile(root, store, lesson, 'recording', source);
  await assert.rejects(saveFile(root, store, lesson, 'recording', path.join(root, 'gone.mp4')));

  const { files } = store.read(lesson.date, lesson.date)(lesson);
  assert.deepEqual(files.map(({ name }) => name), ['class.mp4', 'class 2.mp4']);
  assert.deepEqual(readdirSync(path.join(root, 'files/pottery/2030-01-07')).sort(), ['class 2.mp4', 'class.mp4']);
  const saved = store.getFile(files[1].id);
  assert.ok('path' in saved);
  assert.equal(readFileSync(path.join(root, saved.path), 'utf8'), 'video');
});

test('a file for a revised day that is gone by then is not kept', async (t) => {
  const root = mkdtempSync(path.join(tmpdir(), 'corgi-'));
  t.after(() => rmSync(root, { recursive: true }));
  const store = new LessonStore(openDatabase(path.join(root, 'lessons.sqlite')));
  const lesson = { classId: 'pottery', date: '2030-01-07' };
  const source = path.join(root, 'page.pdf');
  writeFileSync(source, 'page');
  store.addRevision(lesson, '2030-01-08');

  const saving = saveFile(root, store, lesson, '2030-01-08', source);
  store.removeRevision(lesson, '2030-01-08');
  await assert.rejects(saving, /isn’t marked as revised/);
  assert.deepEqual(store.read(lesson.date, lesson.date)(lesson).files, []);
  assert.deepEqual(readdirSync(path.join(root, 'files/pottery/2030-01-07')), []);
});
