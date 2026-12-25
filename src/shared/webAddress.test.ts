import assert from 'node:assert/strict';
import { test } from 'node:test';
import { webAddress } from './webAddress.ts';

test('a web address can leave out https://', () => {
  assert.equal(webAddress(' https://example.com/watch?v=1&t=2#a '), 'https://example.com/watch?v=1&t=2#a');
  assert.equal(webAddress('http://example.com/a'), 'http://example.com/a');
  assert.equal(webAddress('example.com/a'), 'https://example.com/a');
});

test('anything else is not a web address', () => {
  for (const text of ['', 'notes', 'two words.', 'file:///etc/hosts', 'javascript:alert(1)', 'mailto:a@example.com', 'https://']) {
    assert.equal(webAddress(text), null, text);
  }
});
