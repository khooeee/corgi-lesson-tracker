import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { exampleClasses } from '../../shared/exampleClasses.ts';
import { ClassStore } from './ClassStore.ts';
import { openDatabase } from './openDatabase.ts';

test('a version 1 file gains the timetable and keeps its records', (t) => {
  const dir = mkdtempSync(path.join(tmpdir(), 'corgi-'));
  t.after(() => rmSync(dir, { recursive: true }));
  const file = path.join(dir, 'lessons.sqlite');
  const old = new DatabaseSync(file);
  old.exec("CREATE TABLE piano (date TEXT PRIMARY KEY, minutes INTEGER); INSERT INTO piano VALUES ('2030-01-07', 30)");
  old.exec('PRAGMA user_version = 1');
  old.close();

  openDatabase(file).close();
  const db = openDatabase(file);
  const classes = new ClassStore(db);
  for (const weeklyClass of Object.values(exampleClasses)) classes.add(weeklyClass);
  assert.deepEqual(classes.all().map(({ id }) => id), ['pottery', 'drums', 'chess']);
  assert.deepEqual(classes.all()[1].upload, { kind: 'summary', readyAfterDays: 1 });
  assert.equal(db.prepare('SELECT minutes FROM piano').get()?.minutes, 30);
  db.close();
});
