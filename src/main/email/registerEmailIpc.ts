import { ipcMain, shell } from 'electron';
import type { EmailDraft } from '../../shared/emailDraft.ts';
import type { GmailSetup } from '../../shared/gmailSetup.ts';
import type { ConfigFile } from '../ConfigFile.ts';
import { createDraft } from './createDraft.ts';
import { findGog } from './findGog.ts';

const NO_GOG = 'To compose in Gmail, install gog and sign in with it.';

/** Remembering who the email goes to, and composing it in Gmail. */
export function registerEmailIpc(config: ConfigFile): void {
  ipcMain.handle('email:setup', (): GmailSetup => ({
    to: config.read().emailTo ?? '',
    problem: findGog() ? null : NO_GOG,
  }));

  ipcMain.handle('email:save-to', (_event, to: string) => config.save({ emailTo: to.trim() }));

  ipcMain.handle('email:compose', async (_event, draft: EmailDraft) => {
    const gog = findGog();
    if (!gog) throw new Error(NO_GOG);
    await shell.openExternal(await createDraft(gog, draft));
  });
}
