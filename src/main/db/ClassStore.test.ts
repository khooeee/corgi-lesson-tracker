import assert from 'node:assert/strict';
import { test } from 'node:test';
import { exampleClasses } from '../../shared/exampleClasses.ts';
import { ClassStore } from './ClassStore.ts';
import { openDatabase } from './openDatabase.ts';

test('each day sorts by start time, then end time, with unknown times last', () => {
  const classes = new ClassStore(openDatabase(':memory:'));
  const { pottery, drums } = exampleClasses;
  const add = (id: string, startsAt: string | null, endsAt: string | null) =>
    classes.add({ ...pottery, id, startsAt, endsAt });
  classes.add(drums);
  add('unknown', null, null);
  add('afternoon', '13:00', null);
  add('long', '09:00', '12:00');
  add('short', '09:00', '10:00');
  assert.deepEqual(classes.all().map(({ id }) => id), ['short', 'long', 'afternoon', 'unknown', 'drums']);
});
