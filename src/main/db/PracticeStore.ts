import type { DatabaseSync } from 'node:sqlite';
import type { Practice, PracticeDetails } from '../../shared/practice.ts';

/** Saves what to practice every day, and what was entered for each day. */
export class PracticeStore {
  readonly #db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.#db = db;
  }

  /** In the order they were added, removed ones included. */
  all(): Practice[] {
    return this.#db
      .prepare('SELECT id, name, tracks, from_date AS startsOn, to_date AS endsOn FROM practices ORDER BY id')
      .all()
      .map((row) => ({ ...row }) as unknown as Practice);
  }

  get(id: number): Practice {
    const practice = this.all().find((each) => each.id === id);
    if (!practice) throw new Error('There is no such practice.');
    return practice;
  }

  add({ name, tracks, startsOn }: PracticeDetails): void {
    this.#db.prepare('INSERT INTO practices (name, tracks, from_date) VALUES (?, ?, ?)').run(name, tracks, startsOn);
  }

  /** What it tracks stays the same, because the days already entered depend on it. */
  edit(id: number, { name, startsOn }: Pick<PracticeDetails, 'name' | 'startsOn'>): void {
    this.#db.prepare('UPDATE practices SET name = ?, from_date = ? WHERE id = ?').run(name, startsOn, id);
  }

  /** Makes `date` its last day, and forgets what was entered after that. */
  end(id: number, date: string): void {
    this.#db.prepare('DELETE FROM practice_days WHERE practice_id = ? AND date > ?').run(id, date);
    this.#db.prepare('UPDATE practices SET to_date = ? WHERE id = ?').run(date, id);
  }

  /** Forgets a practice and everything entered for it. */
  delete(id: number): void {
    this.#db.prepare('DELETE FROM practice_days WHERE practice_id = ?').run(id);
    this.#db.prepare('DELETE FROM practices WHERE id = ?').run(id);
  }

  /** The minutes, or 1 for a tick. Null when nothing was entered. */
  amountOn(id: number, date: string): number | null {
    const row = this.#db.prepare('SELECT amount FROM practice_days WHERE practice_id = ? AND date = ?').get(id, date);
    return row ? Number(row.amount) : null;
  }

  /** The first day with something entered, or null without any. */
  firstEntry(id: number): string | null {
    const row = this.#db.prepare('SELECT MIN(date) AS date FROM practice_days WHERE practice_id = ?').get(id);
    return row?.date ? String(row.date) : null;
  }

  /** Null clears the day. */
  setAmount(id: number, date: string, amount: number | null): void {
    if (amount === null) {
      this.#db.prepare('DELETE FROM practice_days WHERE practice_id = ? AND date = ?').run(id, date);
      return;
    }
    this.#db
      .prepare(
        `INSERT INTO practice_days (practice_id, date, amount) VALUES (?, ?, ?)
         ON CONFLICT DO UPDATE SET amount = excluded.amount`,
      )
      .run(id, date, amount);
  }
}
