import type { DatabaseSync } from 'node:sqlite';
import { parseClassTime } from './parseClassTime.ts';

/** The version 3 timetable. */
const CLASSES = `
  CREATE TABLE classes (
    id TEXT PRIMARY KEY CHECK (id <> '' AND id NOT GLOB '*[^a-z0-9-]*'),
    name TEXT NOT NULL,
    program TEXT,
    weekday INTEGER NOT NULL CHECK (weekday BETWEEN 1 AND 7),
    starts_at TEXT CHECK (starts_at GLOB '[0-2][0-9]:[0-5][0-9]'),
    ends_at TEXT CHECK (ends_at GLOB '[0-2][0-9]:[0-5][0-9]' AND ends_at > starts_at),
    starts_on TEXT NOT NULL,
    upload TEXT CHECK (upload IN ('recording', 'summary')),
    upload_after_days INTEGER NOT NULL DEFAULT 0
  ) STRICT;
`;

/** Moves a version 2 timetable into version 3's, which has start and end times instead of text and a fixed order. */
export function upgradeClassTimes(db: DatabaseSync): void {
  db.exec(`ALTER TABLE classes RENAME TO old_classes; ${CLASSES}`);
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
