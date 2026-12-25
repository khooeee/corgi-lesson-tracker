import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatClassTime } from './formatClassTime.ts';

test('class times read as people write them', () => {
  const format = (startsAt: string | null, endsAt: string | null = null) => formatClassTime({ startsAt, endsAt });
  assert.equal(format('07:00'), '7am');
  assert.equal(format('12:00'), '12pm');
  assert.equal(format('09:00', '10:30'), '9–10:30am');
  assert.equal(format('12:15', '14:00'), '12:15–2pm');
  assert.equal(format('08:00', '12:00'), '8am–12pm');
  assert.equal(format(null), '');
});
