import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { ConfigFile } from '../ConfigFile.ts';
import { openDatabase } from '../db/openDatabase.ts';
import { Stores } from '../db/Stores.ts';
import { isReminderDue } from './isReminderDue.ts';
import { readReminderSetting } from './readReminderSetting.ts';
import { saveReminderSetting } from './saveReminderSetting.ts';

const today = '2030-01-10';
const clock = (time: string) => new Date(`${today}T${time}:00`);

function setUp(t: TestContext) {
  const root = mkdtempSync(path.join(tmpdir(), 'corgi-'));
  t.after(() => rmSync(root, { recursive: true }));
  const file = path.join(root, 'config.json');
  const config = new ConfigFile(file);
  const stores = new Stores(openDatabase(':memory:'));
  return {
    stores,
    config,
    write: (text: string) => writeFileSync(file, text),
    save: (on: boolean, at: string, now: string) => saveReminderSetting(stores, config, { on, at }, clock(now)),
    due: (now: string) => isReminderDue(stores, readReminderSetting(config), clock(now)),
  };
}

test('reminds at 7pm until set otherwise, once a day', (t) => {
  const { stores, due } = setUp(t);
  assert.equal(due('18:59'), false);
  assert.equal(due('19:00'), true);
  assert.equal(due('23:30'), true);
  stores.reminders.markChecked(today);
  assert.equal(due('19:01'), false);
});

test('reminds at the chosen time, or never when off', (t) => {
  const { config, save, due } = setUp(t);
  config.save({ emailTo: 'a@example.com' });
  save(true, '08:30', '07:00');
  assert.equal(due('08:29'), false);
  assert.equal(due('08:30'), true);
  save(false, '08:30', '07:00');
  assert.equal(due('23:59'), false);
  assert.deepEqual(config.read(), { emailTo: 'a@example.com', reminder: { on: false, at: '08:30' } });
});

test('a time still to come reminds again today, but an earlier one doesn’t', (t) => {
  const { stores, save, due } = setUp(t);
  stores.reminders.markChecked(today);
  save(true, '18:00', '19:30');
  assert.equal(due('19:31'), false);
  save(true, '20:00', '19:30');
  assert.equal(due('19:31'), false);
  assert.equal(due('20:00'), true);
});

test('a time that isn’t one is refused, and ignored in the file', (t) => {
  const { config, write, save } = setUp(t);
  for (const at of ['', '7pm', '24:00']) assert.throws(() => save(true, at, '12:00'), /Enter a time/);
  write('{ "reminder": { "on": false, "at": "7pm" } }');
  assert.deepEqual(readReminderSetting(config), { on: false, at: '19:00' });
  write('{ "reminder": null }');
  assert.deepEqual(readReminderSetting(config), { on: true, at: '19:00' });
});
