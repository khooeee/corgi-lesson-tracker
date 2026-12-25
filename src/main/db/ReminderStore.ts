import type { DatabaseSync } from 'node:sqlite';

/** Remembers which days were already checked, so reopening the app doesn't remind twice. */
export class ReminderStore {
  readonly #db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.#db = db;
  }

  wasChecked(date: string): boolean {
    return this.#db.prepare('SELECT 1 FROM reminders WHERE date = ?').get(date) !== undefined;
  }

  markChecked(date: string): void {
    this.#db.prepare('INSERT INTO reminders (date) VALUES (?) ON CONFLICT DO NOTHING').run(date);
  }

  /** Lets a day be checked again. */
  forget(date: string): void {
    this.#db.prepare('DELETE FROM reminders WHERE date = ?').run(date);
  }
}
