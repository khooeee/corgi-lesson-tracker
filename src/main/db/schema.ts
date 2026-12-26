/** Which part of a lesson a row belongs to: one that every lesson can have, or a day it was revised. */
const PART = `
    part TEXT NOT NULL CHECK (
      part IN ('content', 'journal')
      OR part GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'
    )`;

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

/** The days a class is held, and what it needs. A change from some week on ends one row and starts another. */
const SCHEDULES = `
  CREATE TABLE schedules (
    class_id TEXT NOT NULL,
    from_date TEXT NOT NULL,
    to_date TEXT,
    weekday INTEGER NOT NULL CHECK (weekday BETWEEN 1 AND 7),
    journal INTEGER NOT NULL DEFAULT 1 CHECK (journal IN (0, 1)),
    revisions INTEGER NOT NULL DEFAULT 2 CHECK (revisions BETWEEN 0 AND 6),
    upload INTEGER NOT NULL DEFAULT 0 CHECK (upload IN (0, 1)),
    PRIMARY KEY (class_id, from_date),
    CHECK (to_date >= from_date)
  ) STRICT;
`;

/** What was typed for each part of a lesson. */
const NOTES = `
  CREATE TABLE notes (
    class_id TEXT NOT NULL,
    lesson_date TEXT NOT NULL,
    ${PART},
    text TEXT NOT NULL,
    PRIMARY KEY (class_id, lesson_date, part)
  ) STRICT;
`;

/** What was added to a part of a lesson: a file in the data folder, or a link. */
const FILES = `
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

/** An id is never used again. `to_date` is the last day of a removed practice. An amount is minutes, or 1 for a tick. */
const PRACTICES = `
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

/** Optional marks for classes that have no work to do. Added in version 13. */
export const DONE_MARKS = `
  CREATE TABLE done_marks (
    class_id TEXT NOT NULL,
    lesson_date TEXT NOT NULL,
    PRIMARY KEY (class_id, lesson_date)
  ) STRICT;
`;

/** Every table in a new database file. */
export const SCHEMA = `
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
  ${DONE_MARKS}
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
