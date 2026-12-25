import { BrowserWindow } from 'electron';
import { createWindow } from './createWindow.ts';

/** Brings the window forward, opening it again if it was closed. */
export function showWindow(): void {
  const [window] = BrowserWindow.getAllWindows();
  if (!window) {
    createWindow();
    return;
  }
  if (window.isMinimized()) window.restore();
  window.show();
  window.focus();
}
