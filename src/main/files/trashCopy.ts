import { shell } from 'electron';
import { existsSync } from 'node:fs';
import path from 'node:path';

/** Moves the app's copy of a file to the Trash, unless it is already gone. `file` is relative to the data folder. */
export async function trashCopy(root: string, file: string): Promise<void> {
  const target = path.join(root, file);
  if (existsSync(target)) await shell.trashItem(target);
}
