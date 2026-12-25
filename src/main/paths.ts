import { app } from 'electron';
import path from 'node:path';

/** Holds the database and `files/`. Kept out of the repo, since it is personal. */
export function dataRoot(): string {
  return process.env.CORGI_DATA_ROOT || path.join(app.getPath('home'), 'corgi-lesson-tracker');
}
