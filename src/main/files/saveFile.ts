import { constants, renameSync } from 'node:fs';
import { copyFile, mkdir, rm } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import type { LessonPart, LessonRef } from '../../shared/lesson.ts';
import type { Stores } from '../db/Stores.ts';
import { checkLessonPart } from '../lessons/checkLessonPart.ts';
import { freePath } from './freePath.ts';

/**
 * Copies a file into the data folder, then records it. Recordings are too big for the database, so it only
 * holds where they are. The copy gets its real name once complete, so a failed one is never mistaken for a file.
 */
export async function saveFile(
  root: string,
  stores: Stores,
  lesson: LessonRef,
  part: LessonPart,
  source: string,
  startingDraft: boolean,
): Promise<void> {
  const dir = path.join(root, 'files', lesson.classId, lesson.date);
  const partial = path.join(dir, `.${randomUUID()}.partial`);
  await mkdir(dir, { recursive: true });
  try {
    await copyFile(source, partial, constants.COPYFILE_FICLONE);
    // A big file takes a while to copy, and its revised day may have been removed since.
    checkLessonPart(stores, lesson, part, startingDraft);
    const target = freePath(dir, path.basename(source));
    renameSync(partial, target);
    stores.lessons.addFile(lesson, part, path.basename(target), path.relative(root, target));
  } finally {
    await rm(partial, { force: true });
  }
}
