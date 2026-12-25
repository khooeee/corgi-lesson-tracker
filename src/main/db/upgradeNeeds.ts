import type { DatabaseSync } from 'node:sqlite';

/** Lets a class in a version 4 timetable go without journaling or revising. Until then every class needed both. */
export function upgradeNeeds(db: DatabaseSync): void {
  db.exec(`
    ALTER TABLE schedules ADD COLUMN journal INTEGER NOT NULL DEFAULT 1 CHECK (journal IN (0, 1));
    ALTER TABLE schedules ADD COLUMN revise INTEGER NOT NULL DEFAULT 1 CHECK (revise IN (0, 1));
  `);
}
