import assert from 'node:assert/strict';
import { existsSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { tempFolder } from '../../testing/tempFolder.ts';
import { LockFile } from './LockFile.ts';

function twoMacs(t: TestContext) {
  const file = path.join(tempFolder(t), 'open.lock');
  return {
    file,
    laptop: new LockFile(file, { id: 'a', name: 'Laptop' }),
    desktop: new LockFile(file, { id: 'b', name: 'Desktop' }),
  };
}

test('another Mac sees who has the lessons open until they quit', (t) => {
  const { file, laptop, desktop } = twoMacs(t);
  assert.equal(desktop.otherMac(), null);

  laptop.take();
  assert.equal(desktop.otherMac()?.name, 'Laptop');
  assert.equal(laptop.otherMac(), null, 'its own file, left by a crash, doesn’t keep it out');

  laptop.release();
  assert.equal(existsSync(file), false);
  assert.equal(desktop.otherMac(), null);
});

test('quitting leaves the file of a Mac that opened anyway', (t) => {
  const { laptop, desktop } = twoMacs(t);
  laptop.take();
  desktop.take();
  laptop.release();
  assert.equal(laptop.otherMac()?.name, 'Desktop');
});

test('a damaged file doesn’t keep anyone out', (t) => {
  const { file, laptop, desktop } = twoMacs(t);
  for (const text of ['', '{ "id": ', 'null', '{}']) {
    writeFileSync(file, text);
    assert.equal(laptop.otherMac(), null);
  }
  laptop.take();
  assert.equal(desktop.otherMac()?.name, 'Laptop');
});
