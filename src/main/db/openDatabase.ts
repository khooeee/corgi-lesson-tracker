import { DatabaseSync } from 'node:sqlite';
import { DONE_MARKS, SCHEMA } from './schema.ts';

/** Raise this when the tables change, and upgrade files from version 12 on in `openDatabase`. */
const VERSION = 13;

/** Opens the app's one database file, creating the tables in a new one. */
export function openDatabase(file: string): DatabaseSync {
  const db = new DatabaseSync(file);
  try {
    const version = Number(db.prepare('PRAGMA user_version').get()?.user_version);
    if (version > VERSION) throw new Error(`This data was saved by a newer version of the app (${version}).`);
    if (version === VERSION) return db;
    if (version !== 0 && version !== 12) {
      throw new Error(`This data was saved by an older version of the app (${version}) and can’t be opened.`);
    }
    const changes = version === 0 ? SCHEMA : DONE_MARKS;
    db.exec(`BEGIN; ${changes} PRAGMA user_version = ${VERSION}; COMMIT;`);
    return db;
  } catch (error) {
    db.close();
    throw error;
  }
}
