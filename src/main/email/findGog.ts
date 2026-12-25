import { accessSync, constants } from 'node:fs';
import path from 'node:path';

/** An app opened from Applications doesn't get the terminal's PATH, so Homebrew's folders are looked in too. */
const usualFolders = () => [
  ...(process.env.PATH ?? '').split(path.delimiter).filter(Boolean),
  '/opt/homebrew/bin',
  '/usr/local/bin',
];

/** Where gog, the command that works with Gmail, is installed, or null when it isn't. */
export function findGog(folders = usualFolders()): string | null {
  for (const folder of folders) {
    const file = path.join(folder, 'gog');
    try {
      accessSync(file, constants.X_OK);
      return file;
    } catch {
      // Not in this folder.
    }
  }
  return null;
}
