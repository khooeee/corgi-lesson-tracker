import type { DatabaseSync } from 'node:sqlite';

/** Saves how many minutes of piano were played each day. */
export class PianoStore {
  readonly #db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.#db = db;
  }

  /** Null when nothing was entered. */
  minutesOn(date: string): number | null {
    const row = this.#db.prepare('SELECT minutes FROM piano WHERE date = ?').get(date);
    return row ? Number(row.minutes) : null;
  }

  set(date: string, minutes: number | null): void {
    if (minutes === null) {
      this.#db.prepare('DELETE FROM piano WHERE date = ?').run(date);
      return;
    }
    this.#db
      .prepare('INSERT INTO piano (date, minutes) VALUES (?, ?) ON CONFLICT DO UPDATE SET minutes = excluded.minutes')
      .run(date, minutes);
  }
}
