import assert from 'node:assert/strict';
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { createDraft } from './createDraft.ts';
import { findGog } from './findGog.ts';

const draft = { to: 'a@example.com, b@example.com', subject: 'Progress for Mon – Sun', html: '<b>Pottery</b> ✓' };

/** A folder with a script in place of gog. */
function folderWithGog(t: TestContext, script: string): string {
  const folder = mkdtempSync(path.join(tmpdir(), 'corgi-'));
  t.after(() => rmSync(folder, { recursive: true }));
  writeFileSync(path.join(folder, 'gog'), `#!/bin/sh\ncd "$(dirname "$0")"\n${script}\n`);
  chmodSync(path.join(folder, 'gog'), 0o755);
  return folder;
}

test('a draft is made without sending it, and its address opens it', async (t) => {
  const folder = folderWithGog(t, `
    if [ "$2" = url ]; then
      echo '{"urls":[{"id":"t1","url":"https://mail.google.com/mail/?authuser=me%40example.com#all/t1"}]}'
    else
      printf '%s\\n' "$@" > args
      cat > input
      echo '{"draftId":"r1","message":{"id":"m1","threadId":"t1"}}'
    fi`);
  const gog = findGog([path.join(folder, 'nothing-here'), folder]);
  assert.equal(gog, path.join(folder, 'gog'));

  assert.equal(await createDraft(gog, draft), 'https://mail.google.com/mail/?authuser=me%40example.com#drafts?compose=m1');
  const args = readFileSync(path.join(folder, 'args'), 'utf8').trim().split('\n');
  assert.deepEqual(args.slice(0, 5), ['gmail', 'drafts', 'create', `--to=${draft.to}`, `--subject=${draft.subject}`]);
  assert.ok(args.includes('--gmail-no-send'));
  assert.ok(!args.join().includes('Pottery'));
  assert.equal(readFileSync(path.join(folder, 'input'), 'utf8'), draft.html);
});

test('the first line of what gog says is the reason a draft failed', async (t) => {
  const folder = folderWithGog(t, 'echo "Not signed in." >&2; echo "More about it" >&2; exit 10');
  await assert.rejects(createDraft(path.join(folder, 'gog'), draft), { message: 'Not signed in.' });
});

test('gog is not found when it isn’t installed', (t) => {
  const folder = folderWithGog(t, '');
  assert.equal(findGog([path.join(folder, 'nothing-here')]), null);
});
