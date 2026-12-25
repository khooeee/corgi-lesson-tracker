import { BrowserWindow, dialog, ipcMain, shell } from 'electron';
import { existsSync } from 'node:fs';
import path from 'node:path';
import type { FileKind, LessonRef } from '../../shared/lesson.ts';
import { uploadLabel } from '../../shared/uploadLabel.ts';
import type { Stores } from '../db/Stores.ts';
import { checkLesson } from '../lessons/checkLesson.ts';
import { saveFile } from './saveFile.ts';

/** Adding, opening and removing a lesson's files. */
export function registerFileIpc(root: string, stores: Stores): void {
  const store = stores.lessons;

  ipcMain.handle('files:add', async (event, lesson: LessonRef, kind: FileKind) => {
    checkLesson(stores.classes.all(), lesson);
    const window = BrowserWindow.fromWebContents(event.sender);
    if (!window) return;
    const { filePaths } = await dialog.showOpenDialog(window, {
      message: `Add: ${uploadLabel[kind]}`,
      buttonLabel: 'Add',
      properties: ['openFile', 'multiSelections'],
    });
    for (const source of filePaths) await saveFile(root, store, lesson, kind, source);
  });

  ipcMain.handle('files:open', async (_event, id: number) => {
    const problem = await shell.openPath(path.join(root, store.getFile(id).path));
    if (problem) throw new Error(problem);
  });

  ipcMain.handle('files:remove', async (event, id: number) => {
    const window = BrowserWindow.fromWebContents(event.sender);
    if (!window) return;
    const file = store.getFile(id);
    const { response } = await dialog.showMessageBox(window, {
      message: `Remove “${file.name}”?`,
      detail: 'The app’s copy moves to the Trash.',
      buttons: ['Remove', 'Cancel'],
      defaultId: 0,
      cancelId: 1,
    });
    if (response !== 0) return;
    const target = path.join(root, file.path);
    if (existsSync(target)) await shell.trashItem(target);
    store.removeFile(id);
  });
}
