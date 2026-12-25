import { DatabaseSync } from 'node:sqlite';
import { FILES, upgradeFiles } from './upgradeFiles.ts';
import { upgradeNeeds } from './upgradeNeeds.ts';
import { NOTES, upgradeNotes } from './upgradeNotes.ts';
import { PRACTICES, upgradePractices } from './upgradePractices.ts';
import { upgradeRevisions } from './upgradeRevisions.ts';
import { SCHEDULES, upgradeSchedules } from './upgradeSchedules.ts';
import { upgradeClassTimes } from './upgradeClassTimes.ts';
import { upgradeUploads } from './upgradeUploads.ts';

/** Raise this when the tables change, and upgrade older files in `openDatabase`. */
const VERSION = 12;

/** `id` is also a folder name, so it only holds letters, digits and dashes. */
const CLASSES = `
  CREATE TABLE classes (
    id TEXT PRIMARY KEY CHECK (id <> '' AND id NOT GLOB '*[^a-z0-9-]*'),
    name TEXT NOT NULL,
    program TEXT,
    starts_at TEXT CHECK (starts_at GLOB '[0-2][0-9]:[0-5][0-9]'),
    ends_at TEXT CHECK (ends_at GLOB '[0-2][0-9]:[0-5][0-9]' AND ends_at > starts_at)
  ) STRICT;
`;

const SCHEMA = `
  ${CLASSES}
  ${SCHEDULES}
  ${NOTES}
  CREATE TABLE revisions (
    class_id TEXT NOT NULL,
    lesson_date TEXT NOT NULL,
    revised_on TEXT NOT NULL,
    PRIMARY KEY (class_id, lesson_date, revised_on),
    CHECK (revised_on > lesson_date)
  ) STRICT;
  ${FILES}
  CREATE TABLE skips (
    class_id TEXT NOT NULL,
    lesson_date TEXT NOT NULL,
    PRIMARY KEY (class_id, lesson_date)
  ) STRICT;
  CREATE TABLE holidays (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    from_date TEXT NOT NULL,
    to_date TEXT NOT NULL,
    CHECK (to_date >= from_date)
  ) STRICT;
  ${PRACTICES}
  CREATE TABLE reminders (
    date TEXT PRIMARY KEY
  ) STRICT;
`;

/** Opens the app's one database file, creating the tables in a new one. */
export function openDatabase(file: string): DatabaseSync {
  const db = new DatabaseSync(file);
  try {
    const version = Number(db.prepare('PRAGMA user_version').get()?.user_version);
    if (version > VERSION) throw new Error(`This data was saved by a newer version of the app (${version}).`);
    if (version === VERSION) return db;
    db.exec('BEGIN');
    if (version === 0) db.exec(SCHEMA);
    // Version 1 had the timetable in the code.
    else if (version === 1) db.exec(CLASSES + SCHEDULES);
    else if (version <= 3) {
      if (version === 2) upgradeClassTimes(db);
      upgradeSchedules(db);
    } else {
      if (version === 4) upgradeNeeds(db);
      // Until version 6 a class also had how many days later its upload was ready.
      if (version <= 5) db.exec('ALTER TABLE schedules DROP COLUMN upload_after_days');
      if (version <= 9) upgradeUploads(db);
      if (version <= 10) upgradeRevisions(db);
    }
    if (version > 0 && version <= 9) {
      upgradeFiles(db, version);
      upgradeNotes(db, version);
    }
    if (version > 0) upgradePractices(db);
    db.exec(`PRAGMA user_version = ${VERSION}; COMMIT;`);
    return db;
  } catch (error) {
    db.close();
    throw error;
  }
}
