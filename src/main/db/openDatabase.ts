import { DatabaseSync } from 'node:sqlite';

/** Raise this when the tables change, and upgrade older files in `openDatabase`. */
const VERSION = 2;

/** `id` is also a folder name, so it only holds letters, digits and dashes. */
const CLASSES = `
  CREATE TABLE classes (
    id TEXT PRIMARY KEY CHECK (id <> '' AND id NOT GLOB '*[^a-z0-9-]*'),
    name TEXT NOT NULL,
    program TEXT,
    weekday INTEGER NOT NULL CHECK (weekday BETWEEN 1 AND 7),
    time TEXT NOT NULL,
    starts_on TEXT NOT NULL,
    upload TEXT CHECK (upload IN ('recording', 'summary')),
    upload_after_days INTEGER NOT NULL DEFAULT 0,
    position INTEGER NOT NULL
  ) STRICT;
`;

const SCHEMA = `
  ${CLASSES}
  CREATE TABLE journals (
    class_id TEXT NOT NULL,
    lesson_date TEXT NOT NULL,
    text TEXT NOT NULL,
    PRIMARY KEY (class_id, lesson_date)
  ) STRICT;
  CREATE TABLE revisions (
    class_id TEXT NOT NULL,
    lesson_date TEXT NOT NULL,
    revised_on TEXT NOT NULL,
    PRIMARY KEY (class_id, lesson_date, revised_on),
    CHECK (revised_on > lesson_date)
  ) STRICT;
  CREATE TABLE files (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    class_id TEXT NOT NULL,
    lesson_date TEXT NOT NULL,
    kind TEXT NOT NULL CHECK (kind IN ('journal', 'recording', 'summary', 'other')),
    name TEXT NOT NULL,
    path TEXT NOT NULL
  ) STRICT;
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
  CREATE TABLE piano (
    date TEXT PRIMARY KEY,
    minutes INTEGER NOT NULL CHECK (minutes BETWEEN 0 AND 1440)
  ) STRICT;
  CREATE TABLE reminders (
    date TEXT PRIMARY KEY
  ) STRICT;
`;

/** Opens the app's one database file, creating the tables in a new one. */
export function openDatabase(file: string): DatabaseSync {
  const db = new DatabaseSync(file);
  try {
    const version = Number(db.prepare('PRAGMA user_version').get()?.user_version);
    const save = (tables: string) => db.exec(`BEGIN; ${tables} PRAGMA user_version = ${VERSION}; COMMIT;`);
    if (version === 0) save(SCHEMA);
    // Version 1 had the timetable in the code.
    else if (version === 1) save(CLASSES);
    else if (version !== VERSION) throw new Error(`This data was saved by a newer version of the app (${version}).`);
    return db;
  } catch (error) {
    db.close();
    throw error;
  }
}
