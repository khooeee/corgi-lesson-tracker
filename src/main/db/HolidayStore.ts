import type { DatabaseSync } from 'node:sqlite';
import type { Holiday } from '../../shared/week.ts';

/** Saves the days with no classes. */
export class HolidayStore {
  readonly #db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.#db = db;
  }

  /** Holidays with at least one day in the range. */
  between(from: string, to: string): Holiday[] {
    return this.#db
      .prepare(
        `SELECT id, name, from_date AS "from", to_date AS "to" FROM holidays
         WHERE from_date <= ? AND to_date >= ? ORDER BY from_date, id`,
      )
      .all(to, from)
      .map((row) => ({ ...row }) as unknown as Holiday);
  }

  add({ name, from, to }: Omit<Holiday, 'id'>): void {
    this.#db.prepare('INSERT INTO holidays (name, from_date, to_date) VALUES (?, ?, ?)').run(name, from, to);
  }

  remove(id: number): void {
    this.#db.prepare('DELETE FROM holidays WHERE id = ?').run(id);
  }
}
