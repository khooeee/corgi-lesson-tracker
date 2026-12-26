import type { DatabaseSync } from 'node:sqlite';
import type { LessonFile, LessonPart, LessonRecord, LessonRef, Rating, Revision, RevisedDay } from '../../shared/lesson.ts';
import { lessonKey } from '../../shared/lessonKey.ts';

type Row = { class_id: string; lesson_date: string };

/** Saves what was done for each lesson. */
export class LessonStore {
  readonly #db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.#db = db;
  }

  /** Everything saved for lessons in a range of days. Look one up with the returned function. */
  read(from: string, to: string): (lesson: LessonRef) => Omit<LessonRecord, 'skip'> & { skipped: boolean } {
    const rows = <T>(columns: string, table: string, order = 'lesson_date') => {
      const query = `SELECT class_id, lesson_date${columns} FROM ${table} WHERE lesson_date BETWEEN ? AND ? ORDER BY ${order}`;
      const found = this.#db.prepare(query).all(from, to) as unknown as (Row & T)[];
      return Map.groupBy(found, (row) => lessonKey({ classId: row.class_id, date: row.lesson_date }));
    };
    const notes = rows<{ part: LessonPart; text: string }>(', part, text', 'notes');
    const revisions = rows<Revision>(', revised_on AS day, rating', 'revisions', 'revised_on');
    const finished = rows('', 'finished_revisions');
    const files = rows<Omit<LessonFile, 'url'> & { url: string | null }>(', id, part, name, url', 'files', 'id');
    const skips = rows('', 'skips');
    const doneMarks = rows('', 'done_marks');

    return (lesson) => {
      const key = lessonKey(lesson);
      return {
        notes: Object.fromEntries((notes.get(key) ?? []).map(({ part, text }) => [part, text])),
        revisions: (revisions.get(key) ?? []).map(({ day, rating }) => ({ day, rating })),
        revisionFinished: finished.has(key),
        files: (files.get(key) ?? []).map(({ id, part, name, url }) => ({ id, part, name, url: url ?? undefined })),
        skipped: skips.has(key),
        markedDone: doneMarks.has(key),
      };
    };
  }

  /** Days with saved work, earliest first. Skips and optional marks don't count as work. */
  daysWithWork(classId: string): string[] {
    return this.#db
      .prepare(
        `SELECT lesson_date FROM notes WHERE class_id = :id
         UNION SELECT lesson_date FROM revisions WHERE class_id = :id
         UNION SELECT lesson_date FROM files WHERE class_id = :id ORDER BY lesson_date`,
      )
      .all({ id: classId })
      .map((row) => String(row.lesson_date));
  }

  saveNotes({ classId, date }: LessonRef, part: LessonPart, text: string): void {
    if (text.trim() === '') {
      this.#db.prepare('DELETE FROM notes WHERE class_id = ? AND lesson_date = ? AND part = ?').run(classId, date, part);
      return;
    }
    this.#db
      .prepare(
        `INSERT INTO notes (class_id, lesson_date, part, text) VALUES (?, ?, ?, ?)
         ON CONFLICT DO UPDATE SET text = excluded.text`,
      )
      .run(classId, date, part, text);
  }

  isRevised({ classId, date }: LessonRef, day: RevisedDay): boolean {
    const query = 'SELECT 1 FROM revisions WHERE class_id = ? AND lesson_date = ? AND revised_on = ?';
    return this.#db.prepare(query).get(classId, date, day) !== undefined;
  }

  rateRevision({ classId, date }: LessonRef, day: RevisedDay, rating: Rating): void {
    this.#db
      .prepare(
        `INSERT INTO revisions (class_id, lesson_date, revised_on, rating) VALUES (?, ?, ?, ?)
         ON CONFLICT DO UPDATE SET rating = excluded.rating`,
      )
      .run(classId, date, day, rating);
  }

  setRevisionFinished({ classId, date }: LessonRef, finished: boolean): void {
    const query = finished
      ? 'INSERT INTO finished_revisions (class_id, lesson_date) VALUES (?, ?) ON CONFLICT DO NOTHING'
      : 'DELETE FROM finished_revisions WHERE class_id = ? AND lesson_date = ?';
    this.#db.prepare(query).run(classId, date);
  }

  /** Forgets the day and everything added to it. The app's copies of its files are left for the caller. */
  removeRevision({ classId, date }: LessonRef, day: RevisedDay): void {
    for (const [table, column] of [['notes', 'part'], ['files', 'part'], ['revisions', 'revised_on']]) {
      this.#db
        .prepare(`DELETE FROM ${table} WHERE class_id = ? AND lesson_date = ? AND ${column} = ?`)
        .run(classId, date, day);
    }
  }

  setSkipped({ classId, date }: LessonRef, skipped: boolean): void {
    const query = skipped
      ? 'INSERT INTO skips (class_id, lesson_date) VALUES (?, ?) ON CONFLICT DO NOTHING'
      : 'DELETE FROM skips WHERE class_id = ? AND lesson_date = ?';
    this.#db.prepare(query).run(classId, date);
  }

  setMarkedDone({ classId, date }: LessonRef, done: boolean): void {
    const query = done
      ? 'INSERT INTO done_marks (class_id, lesson_date) VALUES (?, ?) ON CONFLICT DO NOTHING'
      : 'DELETE FROM done_marks WHERE class_id = ? AND lesson_date = ?';
    this.#db.prepare(query).run(classId, date);
  }

  /** `path` is relative to the data folder, so the folder can move. */
  addFile({ classId, date }: LessonRef, part: LessonPart, name: string, path: string): void {
    this.#db
      .prepare('INSERT INTO files (class_id, lesson_date, part, name, path) VALUES (?, ?, ?, ?, ?)')
      .run(classId, date, part, name, path);
  }

  /** Where the files of one part of a lesson are. Its links have no place in the data folder. */
  filePaths({ classId, date }: LessonRef, part: LessonPart): string[] {
    return this.#db
      .prepare('SELECT path FROM files WHERE class_id = ? AND lesson_date = ? AND part = ? AND path IS NOT NULL')
      .all(classId, date, part)
      .map((row) => String(row.path));
  }

  /** `url` is a full web address. The link shows as that address, without its `https://`. */
  addLink({ classId, date }: LessonRef, part: LessonPart, url: string): void {
    this.#db
      .prepare('INSERT INTO files (class_id, lesson_date, part, name, url) VALUES (?, ?, ?, ?, ?)')
      .run(classId, date, part, url.replace(/^https?:\/\//, ''), url);
  }

  /** A file has a `path`, and a link has a `url`. */
  getFile(id: number): { name: string; path: string } | { name: string; url: string } {
    const file = this.#db.prepare('SELECT name, path, url FROM files WHERE id = ?').get(id);
    if (!file) throw new Error('That is no longer in the app.');
    const name = String(file.name);
    return file.url === null ? { name, path: String(file.path) } : { name, url: String(file.url) };
  }

  removeFile(id: number): void {
    this.#db.prepare('DELETE FROM files WHERE id = ?').run(id);
  }
}
