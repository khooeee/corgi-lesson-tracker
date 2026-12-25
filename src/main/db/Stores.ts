import type { DatabaseSync } from 'node:sqlite';
import { ClassStore } from './ClassStore.ts';
import { HolidayStore } from './HolidayStore.ts';
import { LessonStore } from './LessonStore.ts';
import { PracticeStore } from './PracticeStore.ts';
import { ReminderStore } from './ReminderStore.ts';

/** Everything the app saves, over one database. */
export class Stores {
  readonly #db: DatabaseSync;
  readonly classes: ClassStore;
  readonly lessons: LessonStore;
  readonly holidays: HolidayStore;
  readonly practices: PracticeStore;
  readonly reminders: ReminderStore;

  constructor(db: DatabaseSync) {
    this.#db = db;
    this.classes = new ClassStore(db);
    this.lessons = new LessonStore(db);
    this.holidays = new HolidayStore(db);
    this.practices = new PracticeStore(db);
    this.reminders = new ReminderStore(db);
  }
  /** Saves everything `change` does, or nothing when it throws. */
  transaction(change: () => void): void {
    this.#db.exec('BEGIN');
    try {
      change();
      this.#db.exec('COMMIT');
    } catch (error) {
      this.#db.exec('ROLLBACK');
      throw error;
    }
  }
}
