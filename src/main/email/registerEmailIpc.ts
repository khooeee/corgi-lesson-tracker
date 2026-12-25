import { shell } from 'electron';
import type { ConfigFile } from '../ConfigFile.ts';
import { handle } from '../handle.ts';
import { createDraft } from './createDraft.ts';
import { findGog } from './findGog.ts';

const NO_GOG = 'To compose in Gmail, install gog and sign in with it.';

/** Remembering who the email goes to, and composing it in Gmail. */
export function registerEmailIpc(config: ConfigFile): void {
  handle('getGmailSetup', () => ({
    to: config.read().emailTo ?? '',
    problem: findGog() ? null : NO_GOG,
  }));

  handle('saveEmailTo', (_event, to) => config.save({ emailTo: to.trim() }));

  handle('composeEmail', async (_event, draft) => {
    const gog = findGog();
    if (!gog) throw new Error(NO_GOG);
    await shell.openExternal(await createDraft(gog, draft));
  });
}
