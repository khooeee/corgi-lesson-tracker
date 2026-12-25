import type { DatabaseSync } from 'node:sqlite';

/** Lets each class need its own number of days of revising. Until version 11 it was always two days or none. */
export function upgradeRevisions(db: DatabaseSync): void {
  db.exec(`
    ALTER TABLE schedules ADD COLUMN revisions INTEGER NOT NULL DEFAULT 2 CHECK (revisions BETWEEN 0 AND 6);
    UPDATE schedules SET revisions = 0 WHERE revise = 0;
    ALTER TABLE schedules DROP COLUMN revise;
  `);
}
