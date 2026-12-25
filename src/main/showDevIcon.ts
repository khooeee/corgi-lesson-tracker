import { app } from 'electron';
import path from 'node:path';

/** Puts the app's icon in the Dock under `npm start`, which otherwise shows Electron's. A packaged app has its own. */
export function showDevIcon(): void {
  if (app.isPackaged) return;
  app.dock?.setIcon(path.join(app.getAppPath(), 'assets', 'icon.png'));
}
