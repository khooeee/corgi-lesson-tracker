import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import type { ReminderSetting } from '../shared/reminderSetting.ts';

interface Config {
  /** Who the email about the week goes to. */
  emailTo?: string;
  reminder?: ReminderSetting;
}

/** The app's settings, in a file that can also be edited by hand. */
export class ConfigFile {
  readonly #file: string;

  constructor(file: string) {
    this.#file = file;
  }

  read(): Config {
    if (!existsSync(this.#file)) return {};
    try {
      return JSON.parse(readFileSync(this.#file, 'utf8'));
    } catch (error) {
      throw new Error(`Can’t read ${this.#file}. Fix or delete it.`, { cause: error });
    }
  }

  /** Changes some settings and keeps the others. */
  save(changes: Config): void {
    writeFileSync(this.#file, `${JSON.stringify({ ...this.read(), ...changes }, null, 2)}\n`);
  }
}
