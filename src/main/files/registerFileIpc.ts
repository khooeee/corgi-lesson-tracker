import { BrowserWindow, dialog, shell } from 'electron';
import path from 'node:path';
import { partLabel } from '../../shared/partLabel.ts';
import { webAddress } from '../../shared/webAddress.ts';
import { confirmRemove } from '../confirmRemove.ts';
import type { Stores } from '../db/Stores.ts';
import { handle } from '../handle.ts';
import { checkLessonPart } from '../lessons/checkLessonPart.ts';
import { saveFile } from './saveFile.ts';
import { trashCopy } from './trashCopy.ts';

/** Adding, opening and removing a lesson's files and links. */
export function registerFileIpc(root: string, stores: Stores): void {
  const store = stores.lessons;

  handle('addFiles', async (event, lesson, part) => {
    let startingDraft = checkLessonPart(stores, lesson, part);
    const window = BrowserWindow.fromWebContents(event.sender);
    if (!window) return;
    const { filePaths } = await dialog.showOpenDialog(window, {
      message: `Add: ${partLabel(part)}`,
      buttonLabel: 'Add',
      properties: ['openFile', 'multiSelections'],
    });
    for (const source of filePaths) {
      await saveFile(root, stores, lesson, part, source, startingDraft);
      startingDraft = false;
    }
  });

  handle('addLink', (_event, lesson, part, address) => {
    checkLessonPart(stores, lesson, part);
    const url = webAddress(address);
    if (!url) throw new Error('Enter a web address, such as https://example.com/recording.');
    store.addLink(lesson, part, url);
  });

  handle('openFile', async (_event, id) => {
    const file = store.getFile(id);
    if ('url' in file) return shell.openExternal(file.url);
    const problem = await shell.openPath(path.join(root, file.path));
    if (problem) throw new Error(problem);
  });

  handle('removeFile', async (event, id) => {
    const file = store.getFile(id);
    const detail = 'url' in file ? 'Only the link is removed.' : 'The app’s copy moves to the Trash.';
    if (!(await confirmRemove(event.sender, `Remove “${file.name}”?`, detail))) return;
    if ('path' in file) await trashCopy(root, file.path);
    store.removeFile(id);
  });
}
