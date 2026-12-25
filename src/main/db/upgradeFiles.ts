import type { DatabaseSync } from 'node:sqlite';

/** What was added to a lesson: a file in the data folder, or a link. */
export const FILES = `
  CREATE TABLE files (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    class_id TEXT NOT NULL,
    lesson_date TEXT NOT NULL,
    kind TEXT NOT NULL CHECK (kind IN ('journal', 'recording', 'summary', 'other')),
    name TEXT NOT NULL,
    path TEXT,
    url TEXT,
    CHECK ((path IS NULL) <> (url IS NULL))
  ) STRICT;
`;

/** Lets a lesson have links too. Until version 7 it only had files, and a table can't drop NOT NULL in place. */
export function upgradeFiles(db: DatabaseSync): void {
  db.exec(`
    ALTER TABLE files RENAME TO old_files;
    ${FILES}
    INSERT INTO files (id, class_id, lesson_date, kind, name, path)
      SELECT id, class_id, lesson_date, kind, name, path FROM old_files;
    DROP TABLE old_files;
  `);
}
