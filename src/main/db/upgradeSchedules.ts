import type { DatabaseSync } from 'node:sqlite';

/** The days a class is held, and what it needs. A change from some week on ends one row and starts another. */
export const SCHEDULES = `
  CREATE TABLE schedules (
    class_id TEXT NOT NULL,
    from_date TEXT NOT NULL,
    to_date TEXT,
    weekday INTEGER NOT NULL CHECK (weekday BETWEEN 1 AND 7),
    journal INTEGER NOT NULL DEFAULT 1 CHECK (journal IN (0, 1)),
    revisions INTEGER NOT NULL DEFAULT 2 CHECK (revisions BETWEEN 0 AND 6),
    upload INTEGER NOT NULL DEFAULT 0 CHECK (upload IN (0, 1)),
    PRIMARY KEY (class_id, from_date),
    CHECK (to_date >= from_date)
  ) STRICT;
`;

/** Moves the parts of a version 3 timetable that can change from some week on into their own table. */
export function upgradeSchedules(db: DatabaseSync): void {
  db.exec(`
    ${SCHEDULES}
    INSERT INTO schedules (class_id, from_date, weekday, upload)
      SELECT id, starts_on, weekday, upload IS NOT NULL FROM classes;
    ALTER TABLE classes DROP COLUMN weekday;
    ALTER TABLE classes DROP COLUMN starts_on;
    ALTER TABLE classes DROP COLUMN upload;
    ALTER TABLE classes DROP COLUMN upload_after_days;
  `);
}
