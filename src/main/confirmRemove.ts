import { BrowserWindow, dialog, type WebContents } from 'electron';

/** Asks before something is removed, over the window that asked for it. */
export async function confirmRemove(sender: WebContents, message: string, detail: string): Promise<boolean> {
  const window = BrowserWindow.fromWebContents(sender);
  if (!window) return false;
  const { response } = await dialog.showMessageBox(window, {
    message,
    detail,
    buttons: ['Remove', 'Cancel'],
    defaultId: 0,
    cancelId: 1,
  });
  return response === 0;
}
