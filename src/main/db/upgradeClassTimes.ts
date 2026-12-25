import type { DatabaseSync } from 'node:sqlite';
import { parseClassTime } from './parseClassTime.ts';

/** Moves a version 2 timetable into the current table, which has start and end times instead of text and a fixed order. */
export function upgradeClassTimes(db: DatabaseSync, createClasses: string): void {
  db.exec(`ALTER TABLE classes RENAME TO old_classes; ${createClasses}`);
  const add = db.prepare(
    `INSERT INTO classes (id, name, program, weekday, starts_at, ends_at, starts_on, upload, upload_after_days)
     SELECT id, name, program, weekday, ?, ?, starts_on, upload, upload_after_days FROM old_classes WHERE id = ?`,
  );
  for (const { id, time } of db.prepare('SELECT id, time FROM old_classes').all()) {
    const { startsAt, endsAt } = parseClassTime(String(time));
    add.run(startsAt, endsAt, id);
  }
  db.exec('DROP TABLE old_classes');
}
