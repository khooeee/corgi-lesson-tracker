import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { ConfigFile } from './ConfigFile.ts';

test('settings are kept, and a file that can’t be read is left alone', (t) => {
  const root = mkdtempSync(path.join(tmpdir(), 'corgi-'));
  t.after(() => rmSync(root, { recursive: true }));
  const file = path.join(root, 'config.json');
  assert.deepEqual(new ConfigFile(file).read(), {});

  writeFileSync(file, '{ "other": 1 }');
  new ConfigFile(file).save({ emailTo: 'a@example.com, b@example.com' });
  assert.deepEqual(new ConfigFile(file).read(), { other: 1, emailTo: 'a@example.com, b@example.com' });

  writeFileSync(file, '{ "emailTo": ');
  assert.throws(() => new ConfigFile(file).save({ emailTo: 'c@example.com' }), /Fix or delete it/);
  assert.equal(readFileSync(file, 'utf8'), '{ "emailTo": ');
});
