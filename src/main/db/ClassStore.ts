import type { DatabaseSync } from 'node:sqlite';
import type { WeeklyClass } from '../../shared/weeklyClass.ts';

interface Row {
  id: string;
  name: string;
  program: string | null;
  weekday: number;
  starts_at: string | null;
  ends_at: string | null;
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

  /** Each day's classes by start time, with unknown times last. */
  all(): WeeklyClass[] {
    const rows = this.#db
      .prepare('SELECT * FROM classes ORDER BY weekday, starts_at NULLS LAST, ends_at, name')
      .all() as unknown as Row[];
    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      program: row.program ?? undefined,
      weekday: row.weekday,
      startsAt: row.starts_at,
      endsAt: row.ends_at,
      startsOn: row.starts_on,
      upload: row.upload ? { kind: row.upload, readyAfterDays: row.upload_after_days } : undefined,
    }));
  }

  add({ id, name, program, weekday, startsAt, endsAt, startsOn, upload }: WeeklyClass): void {
    this.#db
      .prepare(
        `INSERT INTO classes (id, name, program, weekday, starts_at, ends_at, starts_on, upload, upload_after_days)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(id, name, program ?? null, weekday, startsAt, endsAt, startsOn, upload?.kind ?? null, upload?.readyAfterDays ?? 0);
  }
}
