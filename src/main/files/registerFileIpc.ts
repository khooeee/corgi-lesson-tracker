import { BrowserWindow, dialog, ipcMain, shell } from 'electron';
import path from 'node:path';
import type { LessonPart, LessonRef } from '../../shared/lesson.ts';
import { partLabel } from '../../shared/partLabel.ts';
import { webAddress } from '../../shared/webAddress.ts';
import { confirmRemove } from '../confirmRemove.ts';
import type { Stores } from '../db/Stores.ts';
import { checkLesson } from '../lessons/checkLesson.ts';
import { checkPart } from '../lessons/checkPart.ts';
import { saveFile } from './saveFile.ts';
import { trashCopy } from './trashCopy.ts';

/** Adding, opening and removing a lesson's files and links. */
export function registerFileIpc(root: string, stores: Stores): void {
  const store = stores.lessons;

  ipcMain.handle('files:add', async (event, lesson: LessonRef, part: LessonPart) => {
    checkLesson(stores.classes.all(), lesson);
    checkPart(store, lesson, part);
    const window = BrowserWindow.fromWebContents(event.sender);
    if (!window) return;
    const { filePaths } = await dialog.showOpenDialog(window, {
      message: `Add: ${partLabel(part)}`,
      buttonLabel: 'Add',
      properties: ['openFile', 'multiSelections'],
    });
    for (const source of filePaths) await saveFile(root, store, lesson, part, source);
  });

  ipcMain.handle('links:add', (_event, lesson: LessonRef, part: LessonPart, address: string) => {
    checkLesson(stores.classes.all(), lesson);
    checkPart(store, lesson, part);
    const url = webAddress(address);
    if (!url) throw new Error('Enter a web address, such as https://example.com/recording.');
    store.addLink(lesson, part, url);
  });

  ipcMain.handle('files:open', async (_event, id: number) => {
    const file = store.getFile(id);
    if ('url' in file) return shell.openExternal(file.url);
    const problem = await shell.openPath(path.join(root, file.path));
    if (problem) throw new Error(problem);
  });

  ipcMain.handle('files:remove', async (event, id: number) => {
    const file = store.getFile(id);
    const detail = 'url' in file ? 'Only the link is removed.' : 'The app’s copy moves to the Trash.';
    if (!(await confirmRemove(event.sender, `Remove “${file.name}”?`, detail))) return;
    if ('path' in file) await trashCopy(root, file.path);
    store.removeFile(id);
  });
}
