import type { DatabaseSync } from 'node:sqlite';
import type { WeeklyClass } from '../../shared/weeklyClass.ts';

interface Row {
  id: string;
  name: string;
  program: string | null;
  weekday: number;
  time: string;
  starts_on: string;
  upload: 'recording' | 'summary' | null;
  upload_after_days: number;
}

/** The weekly timetable. */
export class ClassStore {
  readonly #db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.#db = db;
  }

  /** In the order the week shows them. */
  all(): WeeklyClass[] {
    const rows = this.#db.prepare('SELECT * FROM classes ORDER BY position').all() as unknown as Row[];
    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      program: row.program ?? undefined,
      weekday: row.weekday,
      time: row.time,
      startsOn: row.starts_on,
      upload: row.upload ? { kind: row.upload, readyAfterDays: row.upload_after_days } : undefined,
    }));
  }

  /** Adds a class after the others. */
  add({ id, name, program, weekday, time, startsOn, upload }: WeeklyClass): void {
    this.#db
      .prepare(
        `INSERT INTO classes (id, name, program, weekday, time, starts_on, upload, upload_after_days, position)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, (SELECT COALESCE(MAX(position), 0) + 1 FROM classes))`,
      )
      .run(id, name, program ?? null, weekday, time, startsOn, upload?.kind ?? null, upload?.readyAfterDays ?? 0);
  }
}
