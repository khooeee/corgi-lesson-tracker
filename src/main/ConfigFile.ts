import { readFileSync } from 'node:fs';

/** The app's settings, in a file that is edited by hand. */
export class ConfigFile {
  readonly #file: string;

  constructor(file: string) {
    this.#file = file;
  }

  /**
   * Local class or practice names and the subjects whose stickers they use.
   * A missing file or a problem with it should never stop the timetable from opening.
   */
  subjectAliases(): Record<string, string> {
    try {
      const aliases: unknown = JSON.parse(readFileSync(this.#file, 'utf8')).subjectAliases;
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
}
