import { dialog } from 'electron';
import type { LockFile } from './LockFile.ts';

/** Says when the lessons are open on another Mac. Answers whether to open them here. */
export function askToOpenAnyway(lock: LockFile): boolean {
  const other = lock.otherMac();
  if (!other) return true;
  const since = new Date(other.since).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  const choice = dialog.showMessageBoxSync({
    type: 'warning',
    message: `Your lessons are already open on ${other.name}`,
    detail:
      `They were opened there on ${since}. Quit the app there, give the folder a minute to sync, then open it here.\n\n` +
      'Using both at once can lose changes. Only open anyway if the app isn’t running there, such as after a crash.',
    buttons: ['Quit', 'Open Anyway'],
    defaultId: 0,
    cancelId: 0,
  });
  return choice === 1;
}
