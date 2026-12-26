import type { DatabaseSync } from 'node:sqlite';
import type { GardenPage } from '../../shared/week.ts';

export class GardenStore {
  readonly #db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.#db = db;
  }

  pages(): GardenPage[] {
    return this.#db.prepare('SELECT monday, classes FROM garden_pages ORDER BY id').all()
      .map(({ monday, classes }) => ({ monday: String(monday), classes: Number(classes) }));
  }

  add({ monday, classes }: GardenPage): void {
    this.#db.prepare('INSERT INTO garden_pages (monday, classes) VALUES (?, ?)').run(monday, classes);
  }
}
