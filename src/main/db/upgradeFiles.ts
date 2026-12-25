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

/** Lets a revised day have files and links too. A table's checks can't change in place, so this makes a new one. */
export function upgradeFiles(db: DatabaseSync, version: number): void {
  // Until version 7 a lesson only had files, not links.
  if (version < 7) db.exec('ALTER TABLE files ADD COLUMN url TEXT');
  db.exec(`
    ALTER TABLE files RENAME TO old_files;
    ${FILES}
    INSERT INTO files (id, class_id, lesson_date, part, name, path, url)
      SELECT id, class_id, lesson_date, kind, name, path, url FROM old_files;
    DROP TABLE old_files;
  `);
}
