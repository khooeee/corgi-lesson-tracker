import type { DatabaseSync } from 'node:sqlite';

/** Makes an upload something a class needs or doesn't. Until version 10 it was a recording, a summary or nothing. */
export function upgradeUploads(db: DatabaseSync): void {
  db.exec(`
    ALTER TABLE schedules RENAME COLUMN upload TO old_upload;
    ALTER TABLE schedules ADD COLUMN upload INTEGER NOT NULL DEFAULT 0 CHECK (upload IN (0, 1));
    UPDATE schedules SET upload = old_upload IS NOT NULL;
    ALTER TABLE schedules DROP COLUMN old_upload;
  `);
}
