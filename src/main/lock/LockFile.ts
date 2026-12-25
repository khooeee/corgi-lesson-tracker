import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import type { Mac } from './thisMac.ts';

/** Which Mac has the lessons open, and since when. */
type Holder = Mac & { since: string };

/** Says that the lessons are open, in a file beside them, so it reaches every Mac the folder is synced to. */
export class LockFile {
  readonly #file: string;
  readonly #mac: Mac;

  constructor(file: string, mac: Mac) {
    this.#file = file;
    this.#mac = mac;
  }

  /** The other Mac that has the lessons open. A file from this Mac was left by a crash, since the app opens once per Mac. */
  otherMac(): Holder | null {
    const holder = this.#read();
    return holder && holder.id !== this.#mac.id ? holder : null;
  }

  take(): void {
    const holder: Holder = { ...this.#mac, since: new Date().toISOString() };
    writeFileSync(this.#file, `${JSON.stringify(holder, null, 2)}\n`);
  }

  /** Removes the file, unless another Mac has opened the lessons anyway. */
  release(): void {
    if (this.#read()?.id === this.#mac.id) rmSync(this.#file, { force: true });
  }

  /** A file that is missing or damaged doesn't say who has the lessons, so it can't keep anyone out. */
  #read(): Holder | null {
    try {
      const holder = JSON.parse(readFileSync(this.#file, 'utf8'));
      return typeof holder?.id === 'string' ? holder : null;
    } catch {
      return null;
    }
  }
}
