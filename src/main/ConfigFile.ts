import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import type { ReminderSetting } from '../shared/reminderSetting.ts';

interface Config {
  /** Who the email about the week goes to. */
  emailTo?: string;
  reminder?: ReminderSetting;
  /** Local class or practice names and the subjects whose stickers they use. */
  subjectAliases?: Record<string, string>;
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

  /** A problem with the settings should never stop the timetable from opening. */
  subjectAliases(): Record<string, string> {
    try {
      const aliases = this.read().subjectAliases;
      if (!aliases || typeof aliases !== 'object' || Array.isArray(aliases)) return {};
      return Object.fromEntries(
        Object.entries(aliases)
          .filter(([, subject]) => typeof subject === 'string')
          .map(([name, subject]) => [name.trim().toLowerCase(), subject]),
      );
    } catch {
      return {};
    }
  }

  /** Changes some settings and keeps the others. */
  save(changes: Config): void {
    writeFileSync(this.#file, `${JSON.stringify({ ...this.read(), ...changes }, null, 2)}\n`);
  }
}
