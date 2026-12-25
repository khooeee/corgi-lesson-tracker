import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { exampleClasses } from '../../shared/exampleClasses.ts';
import { ClassStore } from './ClassStore.ts';
import { openDatabase } from './openDatabase.ts';
import { PracticeStore } from './PracticeStore.ts';

function newFile(t: TestContext): string {
  const dir = mkdtempSync(path.join(tmpdir(), 'corgi-'));
  t.after(() => rmSync(dir, { recursive: true }));
  return path.join(dir, 'lessons.sqlite');
}

test('a new file starts empty, and keeps what is saved when opened again', (t) => {
  const file = newFile(t);
  const first = openDatabase(file);
  assert.deepEqual(new ClassStore(first).all(), []);
  assert.deepEqual(new PracticeStore(first).all(), []);
  new ClassStore(first).add(exampleClasses.drums);
  first.close();

  const again = openDatabase(file);
  t.after(() => again.close());
  assert.deepEqual(new ClassStore(again).all().map(({ id }) => id), ['drums']);
});

for (const [version, message] of [[11, /older version/], [13, /newer version/]] as const) {
  test(`a version ${version} file is left alone`, (t) => {
    const file = newFile(t);
    const other = new DatabaseSync(file);
    other.exec(`CREATE TABLE piano (date TEXT PRIMARY KEY, minutes INTEGER); PRAGMA user_version = ${version}`);
    other.close();
    const before = readFileSync(file);

    assert.throws(() => openDatabase(file), message);
    assert.deepEqual(readFileSync(file), before);
  });
}
