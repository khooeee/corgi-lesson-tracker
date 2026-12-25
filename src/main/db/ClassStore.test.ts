import assert from 'node:assert/strict';
import { test } from 'node:test';
import { exampleClasses } from '../../testing/exampleClasses.ts';
import { ClassStore } from './ClassStore.ts';
import { openDatabase } from './openDatabase.ts';

test('each day sorts by start time, then end time, with unknown times last', () => {
  const classes = new ClassStore(openDatabase(':memory:'));
  const { pottery, drums } = exampleClasses;
  const add = (name: string, startsAt: string | null, endsAt: string | null) =>
    classes.add({ ...pottery, name, startsAt, endsAt });
  classes.add(drums);
  add('Unknown', null, null);
  add('Afternoon', '13:00', null);
  add('Long', '09:00', '12:00');
  add('Short', '09:00', '10:00');
  assert.deepEqual(classes.all().map(({ id }) => id), ['short', 'long', 'afternoon', 'unknown', 'drums']);
});

test('a new class gets its own id, even after another with its name was removed', () => {
  const classes = new ClassStore(openDatabase(':memory:'));
  const { pottery } = exampleClasses;
  const id = classes.add({ ...pottery, name: 'Café & Théâtre' });
  assert.equal(id, 'cafe-theatre');
  classes.remove(id, pottery.startsOn);
  assert.deepEqual(classes.all(), []);
  assert.equal(classes.add({ ...pottery, name: 'Cafe Theatre' }), 'cafe-theatre-2');
  assert.equal(classes.add({ ...pottery, name: '陶芸' }), 'class');
});
