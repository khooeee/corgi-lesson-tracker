import type { DatabaseSync } from 'node:sqlite';
import type { FileKind, LessonFile, LessonRecord, LessonRef } from '../../shared/lesson.ts';
import { lessonKey } from '../../shared/lessonKey.ts';
import type { ClassUpload } from '../../shared/weeklyClass.ts';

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
    const journals = rows<{ text: string }>(', text', 'journals');
    const revisions = rows<{ revised_on: string }>(', revised_on', 'revisions', 'revised_on');
    const files = rows<Omit<LessonFile, 'url'> & { url: string | null }>(', id, kind, name, url', 'files', 'id');
    const skips = rows('', 'skips');

    return (lesson) => {
      const key = lessonKey(lesson);
      return {
        journal: journals.get(key)?.[0]?.text ?? '',
        revisedOn: (revisions.get(key) ?? []).map((row) => row.revised_on),
        files: (files.get(key) ?? []).map(({ id, kind, name, url }) => ({ id, kind, name, url: url ?? undefined })),
        skipped: skips.has(key),
      };
    };
  }

  /** The days of a class with anything saved, earliest first. Skipping one saves no work. */
  daysWithWork(classId: string): string[] {
    return this.#db
      .prepare(
        `SELECT lesson_date FROM journals WHERE class_id = :id
         UNION SELECT lesson_date FROM revisions WHERE class_id = :id
         UNION SELECT lesson_date FROM files WHERE class_id = :id ORDER BY lesson_date`,
      )
      .all({ id: classId })
      .map((row) => String(row.lesson_date));
  }

  saveJournal({ classId, date }: LessonRef, text: string): void {
    if (text.trim() === '') {
      this.#db.prepare('DELETE FROM journals WHERE class_id = ? AND lesson_date = ?').run(classId, date);
      return;
    }
    this.#db
      .prepare(
        `INSERT INTO journals (class_id, lesson_date, text) VALUES (?, ?, ?)
         ON CONFLICT DO UPDATE SET text = excluded.text`,
      )
      .run(classId, date, text);
  }

  addRevision({ classId, date }: LessonRef, revisedOn: string): void {
    this.#db
      .prepare('INSERT INTO revisions (class_id, lesson_date, revised_on) VALUES (?, ?, ?) ON CONFLICT DO NOTHING')
      .run(classId, date, revisedOn);
  }

  removeRevision({ classId, date }: LessonRef, revisedOn: string): void {
    this.#db
      .prepare('DELETE FROM revisions WHERE class_id = ? AND lesson_date = ? AND revised_on = ?')
      .run(classId, date, revisedOn);
  }

  setSkipped({ classId, date }: LessonRef, skipped: boolean): void {
    const query = skipped
      ? 'INSERT INTO skips (class_id, lesson_date) VALUES (?, ?) ON CONFLICT DO NOTHING'
      : 'DELETE FROM skips WHERE class_id = ? AND lesson_date = ?';
    this.#db.prepare(query).run(classId, date);
  }

  /** `path` is relative to the data folder, so the folder can move. */
  addFile({ classId, date }: LessonRef, kind: FileKind, name: string, path: string): void {
    this.#db
      .prepare('INSERT INTO files (class_id, lesson_date, kind, name, path) VALUES (?, ?, ?, ?, ?)')
      .run(classId, date, kind, name, path);
  }

  /** `url` is a full web address. The link shows as that address, without its `https://`. */
  addLink({ classId, date }: LessonRef, kind: ClassUpload, url: string): void {
    this.#db
      .prepare('INSERT INTO files (class_id, lesson_date, kind, name, url) VALUES (?, ?, ?, ?, ?)')
      .run(classId, date, kind, url.replace(/^https?:\/\//, ''), url);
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
