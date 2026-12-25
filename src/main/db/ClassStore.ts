import type { DatabaseSync } from 'node:sqlite';
import type { ClassDetails, ClassUpload, WeeklyClass } from '../../shared/weeklyClass.ts';
import { newClassId } from './newClassId.ts';

interface Row {
  id: string;
  name: string;
  program: string | null;
  starts_at: string | null;
  ends_at: string | null;
  from_date: string;
  to_date: string | null;
  first_date: string;
  weekday: number;
  journal: number;
  revise: number;
  upload: ClassUpload['kind'] | null;
  upload_after_days: number;
}

/** The weekly timetable. Its names and times are the same in every week. Its days, and what they need, can change from a week on. */
export class ClassStore {
  readonly #db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.#db = db;
  }

  /** Each day's classes by start time, with unknown times last. */
  all(): WeeklyClass[] {
    const rows = this.#db
      .prepare(
        `SELECT *, MIN(from_date) OVER (PARTITION BY id) AS first_date
         FROM classes JOIN schedules ON class_id = id
         ORDER BY weekday, starts_at NULLS LAST, ends_at, name, from_date`,
      )
      .all() as unknown as Row[];
    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      program: row.program ?? undefined,
      weekday: row.weekday,
      startsAt: row.starts_at,
      endsAt: row.ends_at,
      startsOn: row.first_date,
      journal: row.journal === 1,
      revise: row.revise === 1,
      upload: row.upload ? { kind: row.upload, readyAfterDays: row.upload_after_days } : undefined,
      from: row.from_date,
      to: row.to_date,
    }));
  }

  /** Returns the new class's id. */
  add({ name, program, weekday, startsAt, endsAt, startsOn, journal, revise, upload }: ClassDetails): string {
    // Removed classes keep their row here, so their ids are never used again.
    const taken = new Set(this.#db.prepare('SELECT id FROM classes').all().map((row) => String(row.id)));
    const id = newClassId(name, taken);
    this.#db
      .prepare('INSERT INTO classes (id, name, program, starts_at, ends_at) VALUES (?, ?, ?, ?, ?)')
      .run(id, name, program ?? null, startsAt, endsAt);
    this.#db
      .prepare(
        `INSERT INTO schedules (class_id, from_date, weekday, journal, revise, upload, upload_after_days)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(id, startsOn, weekday, Number(journal), Number(revise), upload?.kind ?? null, upload?.readyAfterDays ?? 0);
    return id;
  }

  /** Changes what is the same in every week, past ones included. */
  describe(id: string, { name, program, startsAt, endsAt }: Pick<ClassDetails, 'name' | 'program' | 'startsAt' | 'endsAt'>): void {
    this.#db
      .prepare('UPDATE classes SET name = ?, program = ?, starts_at = ?, ends_at = ? WHERE id = ?')
      .run(name, program ?? null, startsAt, endsAt, id);
  }

  setFirstDay(id: string, date: string): void {
    this.#db.prepare('DELETE FROM schedules WHERE class_id = ? AND to_date < ?').run(id, date);
    const { changes } = this.#db
      .prepare(
        `UPDATE schedules SET from_date = :date
         WHERE class_id = :id AND from_date = (SELECT MIN(from_date) FROM schedules WHERE class_id = :id)`,
      )
      .run({ id, date });
    if (!changes) throw new Error('The first day is after this class ends.');
  }

  setWeekday(id: string, weekday: number, from: string): void {
    this.#splitAt(id, from);
    this.#db.prepare('UPDATE schedules SET weekday = ? WHERE class_id = ? AND from_date >= ?').run(weekday, id, from);
  }

  setJournal(id: string, journal: boolean, from: string): void {
    this.#splitAt(id, from);
    this.#db.prepare('UPDATE schedules SET journal = ? WHERE class_id = ? AND from_date >= ?').run(Number(journal), id, from);
  }

  setRevise(id: string, revise: boolean, from: string): void {
    this.#splitAt(id, from);
    this.#db.prepare('UPDATE schedules SET revise = ? WHERE class_id = ? AND from_date >= ?').run(Number(revise), id, from);
  }

  setUpload(id: string, upload: ClassUpload | undefined, from: string): void {
    this.#splitAt(id, from);
    this.#db
      .prepare('UPDATE schedules SET upload = ?, upload_after_days = ? WHERE class_id = ? AND from_date >= ?')
      .run(upload?.kind ?? null, upload?.readyAfterDays ?? 0, id, from);
  }

  /** Ends a class the day before `from`. */
  remove(id: string, from: string): void {
    this.#splitAt(id, from);
    this.#db.prepare('DELETE FROM schedules WHERE class_id = ? AND from_date >= ?').run(id, from);
  }

  /** Makes a schedule start on `from`, so it can change from then on without touching earlier days. */
  #splitAt(id: string, from: string): void {
    const across = 'class_id = :id AND from_date < :from AND (to_date IS NULL OR to_date >= :from)';
    this.#db
      .prepare(
        `INSERT INTO schedules (class_id, from_date, to_date, weekday, journal, revise, upload, upload_after_days)
         SELECT class_id, :from, to_date, weekday, journal, revise, upload, upload_after_days FROM schedules WHERE ${across}`,
      )
      .run({ id, from });
    this.#db.prepare(`UPDATE schedules SET to_date = date(:from, '-1 day') WHERE ${across}`).run({ id, from });
    if (!this.#db.prepare('SELECT 1 FROM schedules WHERE class_id = ? AND from_date >= ?').get(id, from)) {
      throw new Error('This class has already ended by that week.');
    }
  }
}
