import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { exampleClasses } from '../../shared/exampleClasses.ts';
import { ClassStore } from './ClassStore.ts';
import { LessonStore } from './LessonStore.ts';
import { openDatabase } from './openDatabase.ts';
import { PracticeStore } from './PracticeStore.ts';

/** Saves a file as an older version of the app did, then opens it twice with this one. */
function reopen(t: TestContext, version: number, tables: string): DatabaseSync {
  const lesson = { classId: 'drums', date: '2030-01-09' };
  const dir = mkdtempSync(path.join(tmpdir(), 'corgi-'));
  t.after(() => rmSync(dir, { recursive: true }));
  const file = path.join(dir, 'lessons.sqlite');
  const old = new DatabaseSync(file);
  old.exec("CREATE TABLE piano (date TEXT PRIMARY KEY, minutes INTEGER); INSERT INTO piano VALUES ('2030-01-07', 30)");
  old.exec(
    `CREATE TABLE files (id INTEGER PRIMARY KEY AUTOINCREMENT, class_id TEXT NOT NULL, lesson_date TEXT NOT NULL,
       kind TEXT NOT NULL, name TEXT NOT NULL, path TEXT NOT NULL) STRICT;
     INSERT INTO files VALUES (4, 'drums', '2030-01-09', 'summary', 'class.pdf', 'files/class.pdf');
     CREATE TABLE journals (class_id TEXT NOT NULL, lesson_date TEXT NOT NULL, text TEXT NOT NULL,
       PRIMARY KEY (class_id, lesson_date)) STRICT;
     INSERT INTO journals VALUES ('drums', '2030-01-09', 'Paradiddles');
     CREATE TABLE revisions (class_id TEXT NOT NULL, lesson_date TEXT NOT NULL, revised_on TEXT NOT NULL,
       PRIMARY KEY (class_id, lesson_date, revised_on)) STRICT;
     CREATE TABLE skips (class_id TEXT NOT NULL, lesson_date TEXT NOT NULL, PRIMARY KEY (class_id, lesson_date)) STRICT;`,
  );
  old.exec(`${tables} PRAGMA user_version = ${version}`);
  old.close();

  openDatabase(file).close();
  const db = openDatabase(file);
  t.after(() => db.close());
  const practices = new PracticeStore(db);
  assert.equal(practices.get(1).name, 'Piano');
  assert.equal(practices.amountOn(1, '2030-01-07'), 30);
  const lessons = new LessonStore(db);
  const { notes, files } = lessons.read(lesson.date, lesson.date)(lesson);
  assert.deepEqual(notes, { journal: 'Paradiddles' });
  assert.deepEqual(files[0], { id: 4, part: 'content', name: 'class.pdf', url: undefined });
  assert.deepEqual(lessons.getFile(4), { name: 'class.pdf', path: 'files/class.pdf' });
  return db;
}

/** Versions 6 to 9, with a class that changed what must be uploaded. */
const timetable = `
  CREATE TABLE classes (id TEXT PRIMARY KEY, name TEXT NOT NULL, program TEXT, starts_at TEXT, ends_at TEXT) STRICT;
  CREATE TABLE schedules (class_id TEXT NOT NULL, from_date TEXT NOT NULL, to_date TEXT, weekday INTEGER NOT NULL,
    journal INTEGER NOT NULL DEFAULT 1, revise INTEGER NOT NULL DEFAULT 1, upload TEXT CHECK (upload IN ('recording', 'summary')),
    PRIMARY KEY (class_id, from_date), CHECK (to_date >= from_date)) STRICT;
  INSERT INTO classes VALUES ('drums', 'Drums', NULL, '16:00', NULL);
  INSERT INTO schedules VALUES
    ('drums', '2030-01-07', '2030-01-13', 3, 1, 1, 'summary'),
    ('drums', '2030-01-14', '2030-01-20', 3, 1, 1, 'recording'),
    ('drums', '2030-01-21', NULL, 3, 1, 1, NULL);`;

/** Notes and files, as they are from version 10. */
const lessonPart = `part TEXT NOT NULL CHECK (part IN ('content', 'journal')
  OR part GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]')`;
const lessonTables = `
  DROP TABLE files;
  CREATE TABLE files (id INTEGER PRIMARY KEY AUTOINCREMENT, class_id TEXT NOT NULL, lesson_date TEXT NOT NULL,
    ${lessonPart}, name TEXT NOT NULL, path TEXT, url TEXT, CHECK ((path IS NULL) <> (url IS NULL))) STRICT;
  INSERT INTO files VALUES (4, 'drums', '2030-01-09', 'content', 'class.pdf', 'files/class.pdf', NULL);
  DROP TABLE journals;
  CREATE TABLE notes (class_id TEXT NOT NULL, lesson_date TEXT NOT NULL, ${lessonPart}, text TEXT NOT NULL,
    PRIMARY KEY (class_id, lesson_date, part)) STRICT;
  INSERT INTO notes VALUES ('drums', '2030-01-09', 'journal', 'Paradiddles');`;

test('a version 1 file gains the timetable', (t) => {
  const classes = new ClassStore(reopen(t, 1, ''));
  for (const weeklyClass of Object.values(exampleClasses)) classes.add(weeklyClass);
  assert.deepEqual(classes.all().map(({ id }) => id), ['pottery', 'drums', 'chess']);
  assert.deepEqual(classes.all().map(({ upload }) => upload), [true, true, false]);
});

test('a version 2 timetable gets real times and keeps the rest', (t) => {
  const db = reopen(
    t,
    2,
    `CREATE TABLE classes (id TEXT PRIMARY KEY, name TEXT, program TEXT, weekday INTEGER, time TEXT,
       starts_on TEXT, upload TEXT, upload_after_days INTEGER, position INTEGER);
     INSERT INTO classes VALUES
       ('range', 'Range', 'Club', 1, '10–11:30am', '2030-01-07', 'summary', 1, 1),
       ('across', 'Across', NULL, 2, '11am–3:30pm', '2030-01-07', NULL, 0, 2),
       ('noon', 'Noon', NULL, 3, '12pm', '2030-01-07', NULL, 0, 3),
       ('after-noon', 'After noon', NULL, 4, '12:30–2pm', '2030-01-07', NULL, 0, 4),
       ('words', 'Words', NULL, 5, 'Morning', '2030-01-07', NULL, 0, 5),
       ('empty', 'Empty', NULL, 6, '', '2030-01-07', NULL, 0, 6);`,
  );
  const classes = new ClassStore(db).all();
  assert.deepEqual(
    classes.map(({ id, startsAt, endsAt }) => [id, startsAt, endsAt]),
    [
      ['range', '10:00', '11:30'],
      ['across', '11:00', '15:30'],
      ['noon', '12:00', null],
      ['after-noon', '12:30', '14:00'],
      ['words', null, null],
      ['empty', null, null],
    ],
  );
  const { name, program, startsOn, upload } = classes[0];
  assert.deepEqual({ name, program, startsOn, upload }, {
    name: 'Range', program: 'Club', startsOn: '2030-01-07', upload: true,
  });
  assert.equal(classes[1].upload, false);
});

test('a version 3 class keeps its day, first day and upload, and goes on', (t) => {
  const db = reopen(
    t,
    3,
    `CREATE TABLE classes (id TEXT PRIMARY KEY CHECK (id <> ''), name TEXT NOT NULL, program TEXT,
       weekday INTEGER NOT NULL CHECK (weekday BETWEEN 1 AND 7), starts_at TEXT,
       ends_at TEXT CHECK (ends_at > starts_at), starts_on TEXT NOT NULL,
       upload TEXT CHECK (upload IN ('recording', 'summary')), upload_after_days INTEGER NOT NULL DEFAULT 0) STRICT;
     INSERT INTO classes VALUES ('drums', 'Drums', NULL, 3, '16:00', NULL, '2030-01-07', 'summary', 1);`,
  );
  assert.deepEqual(new ClassStore(db).all(), [{ ...exampleClasses.drums, program: undefined }]);
});

test('a version 4 class still needs its journal and revising, and can now go without', (t) => {
  const db = reopen(
    t,
    4,
    `CREATE TABLE classes (id TEXT PRIMARY KEY, name TEXT NOT NULL, program TEXT, starts_at TEXT, ends_at TEXT) STRICT;
     CREATE TABLE schedules (class_id TEXT NOT NULL, from_date TEXT NOT NULL, to_date TEXT, weekday INTEGER NOT NULL,
       upload TEXT, upload_after_days INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (class_id, from_date)) STRICT;
     INSERT INTO classes VALUES ('drums', 'Drums', NULL, '16:00', NULL);
     INSERT INTO schedules VALUES ('drums', '2030-01-07', NULL, 3, 'summary', 1);`,
  );
  const classes = new ClassStore(db);
  assert.deepEqual(classes.all(), [{ ...exampleClasses.drums, program: undefined }]);
  classes.add({ ...exampleClasses.chess, journal: false, revisions: 0 });
  assert.deepEqual(classes.all()[1], { ...exampleClasses.chess, journal: false, revisions: 0 });
});

test('a version 5 class keeps its upload, but not when that was ready', (t) => {
  const db = reopen(
    t,
    5,
    `CREATE TABLE classes (id TEXT PRIMARY KEY, name TEXT NOT NULL, program TEXT, starts_at TEXT, ends_at TEXT) STRICT;
     CREATE TABLE schedules (class_id TEXT NOT NULL, from_date TEXT NOT NULL, to_date TEXT, weekday INTEGER NOT NULL,
       journal INTEGER NOT NULL DEFAULT 1, revise INTEGER NOT NULL DEFAULT 1, upload TEXT CHECK (upload IN ('recording', 'summary')),
       upload_after_days INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (class_id, from_date), CHECK (to_date >= from_date)) STRICT;
     INSERT INTO classes VALUES ('drums', 'Drums', NULL, '16:00', NULL);
     INSERT INTO schedules VALUES ('drums', '2030-01-07', NULL, 3, 1, 1, 'summary', 1);`,
  );
  assert.deepEqual(new ClassStore(db).all(), [{ ...exampleClasses.drums, program: undefined }]);
  assert.ok(!db.prepare('PRAGMA table_info(schedules)').all().some(({ name }) => name === 'upload_after_days'));
});

test('a version 6 lesson keeps its files, and can now have links', (t) => {
  const lessons = new LessonStore(reopen(t, 6, timetable));
  lessons.addLink({ classId: 'drums', date: '2030-01-09' }, 'content', 'https://example.com/a');
  assert.deepEqual(lessons.getFile(5), { name: 'example.com/a', url: 'https://example.com/a' });
});

test('a version 7 lesson keeps its links, and a revised day can now have some too', (t) => {
  const lesson = { classId: 'drums', date: '2030-01-09' };
  const db = reopen(
    t,
    7,
    `ALTER TABLE files RENAME TO older_files;
     CREATE TABLE files (id INTEGER PRIMARY KEY AUTOINCREMENT, class_id TEXT NOT NULL, lesson_date TEXT NOT NULL,
       kind TEXT NOT NULL CHECK (kind IN ('journal', 'recording', 'summary', 'other')), name TEXT NOT NULL,
       path TEXT, url TEXT, CHECK ((path IS NULL) <> (url IS NULL))) STRICT;
     INSERT INTO files SELECT *, NULL FROM older_files;
     DROP TABLE older_files;
     INSERT INTO files VALUES (5, 'drums', '2030-01-09', 'summary', 'example.com/a', NULL, 'https://example.com/a');
     INSERT INTO revisions VALUES ('drums', '2030-01-09', '2030-01-10');
     ${timetable}`,
  );
  const lessons = new LessonStore(db);
  assert.deepEqual(lessons.getFile(5), { name: 'example.com/a', url: 'https://example.com/a' });
  lessons.addLink(lesson, '2030-01-10', 'https://example.com/b');
  assert.deepEqual(
    lessons.read(lesson.date, lesson.date)(lesson).files.map(({ id, part }) => [id, part]),
    [[4, 'content'], [5, 'content'], [6, '2030-01-10']],
  );
});

test('a version 8 lesson keeps everything, and its other files move to its journal', (t) => {
  const lesson = { classId: 'drums', date: '2030-01-09' };
  const part = `part TEXT NOT NULL CHECK (part IN ('journal', 'recording', 'summary', 'other')
    OR part GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]')`;
  const db = reopen(
    t,
    8,
    `DROP TABLE files;
     CREATE TABLE files (id INTEGER PRIMARY KEY AUTOINCREMENT, class_id TEXT NOT NULL, lesson_date TEXT NOT NULL,
       ${part}, name TEXT NOT NULL, path TEXT, url TEXT, CHECK ((path IS NULL) <> (url IS NULL))) STRICT;
     INSERT INTO files VALUES
       (4, 'drums', '2030-01-09', 'summary', 'class.pdf', 'files/class.pdf', NULL),
       (5, 'drums', '2030-01-09', 'other', 'photo.jpg', 'files/photo.jpg', NULL),
       (6, 'drums', '2030-01-09', '2030-01-10', 'example.com/a', NULL, 'https://example.com/a');
     DROP TABLE journals;
     CREATE TABLE notes (class_id TEXT NOT NULL, lesson_date TEXT NOT NULL, ${part}, text TEXT NOT NULL,
       PRIMARY KEY (class_id, lesson_date, part)) STRICT;
     INSERT INTO notes VALUES
       ('drums', '2030-01-09', 'journal', 'Paradiddles'),
       ('drums', '2030-01-16', '2030-01-17', 'Rolls');
     INSERT INTO revisions VALUES ('drums', '2030-01-09', '2030-01-10'), ('drums', '2030-01-16', '2030-01-17');
     ${timetable}`,
  );
  const lessons = new LessonStore(db);
  assert.deepEqual(
    lessons.read(lesson.date, lesson.date)(lesson).files.map(({ id, part }) => [id, part]),
    [[4, 'content'], [5, 'journal'], [6, '2030-01-10']],
  );
  assert.deepEqual(lessons.getFile(5), { name: 'photo.jpg', path: 'files/photo.jpg' });
  const next = { ...lesson, date: '2030-01-16' };
  assert.deepEqual(lessons.read(next.date, next.date)(next).notes, { '2030-01-17': 'Rolls' });
  for (const table of ['files', 'notes']) {
    assert.throws(() => db.exec(`UPDATE ${table} SET part = 'other'`), /CHECK constraint/);
  }
});

test('a version 9 recording and summary become one part, for a class that needs an upload or doesn’t', (t) => {
  const part = `part TEXT NOT NULL CHECK (part IN ('journal', 'recording', 'summary')
    OR part GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]')`;
  const db = reopen(
    t,
    9,
    `DROP TABLE files;
     CREATE TABLE files (id INTEGER PRIMARY KEY AUTOINCREMENT, class_id TEXT NOT NULL, lesson_date TEXT NOT NULL,
       ${part}, name TEXT NOT NULL, path TEXT, url TEXT, CHECK ((path IS NULL) <> (url IS NULL))) STRICT;
     INSERT INTO files VALUES
       (4, 'drums', '2030-01-09', 'summary', 'class.pdf', 'files/class.pdf', NULL),
       (5, 'drums', '2030-01-09', 'recording', 'example.com/a', NULL, 'https://example.com/a');
     DROP TABLE journals;
     CREATE TABLE notes (class_id TEXT NOT NULL, lesson_date TEXT NOT NULL, ${part}, text TEXT NOT NULL,
       PRIMARY KEY (class_id, lesson_date, part)) STRICT;
     INSERT INTO notes VALUES
       ('drums', '2030-01-09', 'journal', 'Paradiddles'),
       ('drums', '2030-01-16', 'summary', 'Fills'),
       ('drums', '2030-01-16', 'recording', 'Rolls'),
       ('drums', '2030-01-16', 'journal', 'Flams');
     ${timetable}`,
  );
  const lessons = new LessonStore(db);
  const read = (date: string) => lessons.read(date, date)({ classId: 'drums', date });
  assert.deepEqual(read('2030-01-09').files.map(({ id, part }) => [id, part]), [[4, 'content'], [5, 'content']]);
  assert.deepEqual(read('2030-01-16').notes, { content: 'Rolls\n\nFills', journal: 'Flams' });
  assert.deepEqual(
    new ClassStore(db).all().map(({ from, to, upload }) => [from, to, upload]),
    [['2030-01-07', '2030-01-13', true], ['2030-01-14', '2030-01-20', true], ['2030-01-21', null, false]],
  );
});

test('a version 10 class needs two days of revising or none, and can now need another number', (t) => {
  const db = reopen(
    t,
    10,
    `${lessonTables}
     CREATE TABLE classes (id TEXT PRIMARY KEY, name TEXT NOT NULL, program TEXT, starts_at TEXT, ends_at TEXT) STRICT;
     CREATE TABLE schedules (class_id TEXT NOT NULL, from_date TEXT NOT NULL, to_date TEXT, weekday INTEGER NOT NULL,
       journal INTEGER NOT NULL DEFAULT 1 CHECK (journal IN (0, 1)), revise INTEGER NOT NULL DEFAULT 1 CHECK (revise IN (0, 1)),
       upload INTEGER NOT NULL DEFAULT 0 CHECK (upload IN (0, 1)), PRIMARY KEY (class_id, from_date),
       CHECK (to_date >= from_date)) STRICT;
     INSERT INTO classes VALUES ('drums', 'Drums', NULL, '16:00', NULL);
     INSERT INTO schedules VALUES
       ('drums', '2030-01-07', '2030-01-13', 3, 1, 1, 1),
       ('drums', '2030-01-14', NULL, 3, 1, 0, 1);`,
  );
  const classes = new ClassStore(db);
  const needs = () => classes.all().map(({ from, revisions, upload }) => [from, revisions, upload]);
  assert.deepEqual(needs(), [['2030-01-07', 2, true], ['2030-01-14', 0, true]]);
  classes.setRevisions('drums', 4, '2030-01-21');
  assert.deepEqual(needs(), [['2030-01-07', 2, true], ['2030-01-14', 0, true], ['2030-01-21', 4, true]]);
  assert.throws(() => classes.setRevisions('drums', 7, '2030-01-21'), /CHECK constraint/);
});

test('version 11 piano becomes a practice that goes on, from its first entry when that is earlier', (t) => {
  const start = (tables: string) => new PracticeStore(reopen(t, 11, `${lessonTables} ${tables}`)).all();
  const piano = { id: 1, name: 'Piano', tracks: 'minutes', startsOn: '2026-12-24', endsOn: null };
  assert.deepEqual(start(''), [piano]);
  assert.deepEqual(start("INSERT INTO piano VALUES ('2026-12-22', 20);"), [{ ...piano, startsOn: '2026-12-22' }]);
});

test('a new file starts without any practice', () => {
  assert.deepEqual(new PracticeStore(openDatabase(':memory:')).all(), []);
});

test('a file from a newer version is left alone', (t) => {
  assert.throws(() => reopen(t, 99, ''), /newer version/);
});
