import assert from 'node:assert/strict';
import { test } from 'node:test';
import { contentSummary } from './contentSummary.ts';
import type { LessonFile } from './lesson.ts';

test('counts what one part of a lesson has, and leaves out what it doesn’t', () => {
  const files: LessonFile[] = [
    { id: 1, part: '2030-01-08', name: 'page.pdf' },
    { id: 2, part: '2030-01-08', name: 'page 2.pdf' },
    { id: 3, part: '2030-01-08', name: 'example.com/a', url: 'https://example.com/a' },
    { id: 4, part: 'journal', name: 'page.pdf' },
  ];
  const lesson = { notes: { '2030-01-08': 'Scales', '2030-01-09': 'Chords' }, files };
  assert.equal(contentSummary(lesson, '2030-01-08'), '2 files · 1 link · notes');
  assert.equal(contentSummary(lesson, '2030-01-09'), 'notes');
  assert.equal(contentSummary(lesson, 'journal'), '1 file');
  assert.equal(contentSummary(lesson, 'recording'), '');
});
