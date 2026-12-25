import { existsSync } from 'node:fs';
import path from 'node:path';

/** A path in `dir` that nothing uses yet: `name`, or "name 2.pdf" and so on. */
export function freePath(dir: string, name: string): string {
  const { name: stem, ext } = path.parse(name);
  let candidate = path.join(dir, name);
  for (let copy = 2; existsSync(candidate); copy += 1) candidate = path.join(dir, `${stem} ${copy}${ext}`);
  return candidate;
}
