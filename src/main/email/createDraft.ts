import type { EmailDraft } from '../../shared/emailDraft.ts';
import { runGog } from './runGog.ts';

/** Saves a draft in Gmail and answers with the address that opens it. */
export async function createDraft(gog: string, { to, subject, html }: EmailDraft): Promise<string> {
  const create = ['gmail', 'drafts', 'create', `--to=${to}`, `--subject=${subject}`, '--body-html-file=-'];
  const { message } = (await runGog(gog, create, html)) as { message: { id: string; threadId: string } };
  // gog knows which Google account the draft is in, and puts it in the address of its thread.
  const { urls } = (await runGog(gog, ['gmail', 'url', message.threadId])) as { urls: { url: string }[] };
  const address = new URL(urls[0].url);
  // Google doesn't document this way of opening one draft.
  address.hash = `drafts?compose=${message.id}`;
  return address.href;
}
