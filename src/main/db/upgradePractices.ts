import type { DatabaseSync } from 'node:sqlite';

/** An id is never used again. `to_date` is the last day of a removed practice. An amount is minutes, or 1 for a tick. */
export const PRACTICES = `
  CREATE TABLE practices (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    tracks TEXT NOT NULL CHECK (tracks IN ('minutes', 'tick')),
    from_date TEXT NOT NULL,
    to_date TEXT,
    CHECK (to_date >= from_date)
  ) STRICT;
  CREATE TABLE practice_days (
    practice_id INTEGER NOT NULL,
    date TEXT NOT NULL,
    amount INTEGER NOT NULL CHECK (amount BETWEEN 0 AND 1440),
    PRIMARY KEY (practice_id, date)
  ) STRICT;
`;

/** Makes piano the first of any number of practices. Until version 12 it was the only one, expected from December 24, 2026. */
export function upgradePractices(db: DatabaseSync): void {
  db.exec(`
    ${PRACTICES}
    INSERT INTO practices (id, name, tracks, from_date)
      SELECT 1, 'Piano', 'minutes', MIN('2026-12-24', COALESCE(MIN(date), '2026-12-24')) FROM piano;
    INSERT INTO practice_days (practice_id, date, amount) SELECT 1, date, minutes FROM piano;
    DROP TABLE piano;
  `);
}
