import type { DatabaseSync } from 'node:sqlite';
import { PART } from './partColumn.ts';
import { UPGRADED_PART } from './upgradedPart.ts';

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

/** Brings notes up to the parts a lesson has now. Notes that end up in the same part are joined. */
export function upgradeNotes(db: DatabaseSync, version: number): void {
  if (version >= 8) {
    db.exec(`
      ALTER TABLE notes RENAME TO old_notes;
      ${NOTES}
      INSERT INTO notes (class_id, lesson_date, part, text)
        SELECT class_id, lesson_date, ${UPGRADED_PART} AS new_part, group_concat(text, char(10, 10) ORDER BY part)
        FROM old_notes GROUP BY class_id, lesson_date, new_part;
      DROP TABLE old_notes;
    `);
    return;
  }
  // Until version 8 only the journal had notes.
  db.exec(`
    ${NOTES}
    INSERT INTO notes (class_id, lesson_date, part, text)
      SELECT class_id, lesson_date, 'journal', text FROM journals;
    DROP TABLE journals;
  `);
}
