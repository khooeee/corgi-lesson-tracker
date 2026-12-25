import type { DatabaseSync } from 'node:sqlite';
import { PART } from './partColumn.ts';

/** What was added to a part of a lesson: a file in the data folder, or a link. */
export const FILES = `
  CREATE TABLE files (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    class_id TEXT NOT NULL,
    lesson_date TEXT NOT NULL,
    ${PART},
    name TEXT NOT NULL,
    path TEXT,
    url TEXT,
    CHECK ((path IS NULL) <> (url IS NULL))
  ) STRICT;
`;

/** Brings files and links up to the parts a lesson has now. A table's checks can't change in place, so this makes a new one. */
export function upgradeFiles(db: DatabaseSync, version: number): void {
  // Until version 7 a lesson only had files, not links.
  if (version < 7) db.exec('ALTER TABLE files ADD COLUMN url TEXT');
  // Until version 8 the part was called a kind, and a revised day had no files.
  if (version < 8) db.exec('ALTER TABLE files RENAME COLUMN kind TO part');
  // Until version 9 a lesson also had other files. They move to its journal, so none are lost.
  db.exec(`
    ALTER TABLE files RENAME TO old_files;
    ${FILES}
    INSERT INTO files (id, class_id, lesson_date, part, name, path, url)
      SELECT id, class_id, lesson_date, CASE part WHEN 'other' THEN 'journal' ELSE part END, name, path, url
      FROM old_files;
    DROP TABLE old_files;
  `);
}
