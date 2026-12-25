import type { DatabaseSync } from 'node:sqlite';
import { PART } from './partColumn.ts';

/** What was typed for each part of a lesson. */
export const NOTES = `
  CREATE TABLE notes (
    class_id TEXT NOT NULL,
    lesson_date TEXT NOT NULL,
    ${PART},
    text TEXT NOT NULL,
    PRIMARY KEY (class_id, lesson_date, part)
  ) STRICT;
`;

/** Lets every part of a lesson have notes. Until version 8 only the journal had them. */
export function upgradeNotes(db: DatabaseSync): void {
  db.exec(`
    ${NOTES}
    INSERT INTO notes (class_id, lesson_date, part, text)
      SELECT class_id, lesson_date, 'journal', text FROM journals;
    DROP TABLE journals;
  `);
}
