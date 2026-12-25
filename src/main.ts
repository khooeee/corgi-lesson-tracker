import { app, dialog } from 'electron';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { ConfigFile } from './main/ConfigFile.ts';
import { createWindow } from './main/createWindow.ts';
import { openDatabase } from './main/db/openDatabase.ts';
import { Stores } from './main/db/Stores.ts';
import { askToOpenAnyway } from './main/lock/askToOpenAnyway.ts';
import { LockFile } from './main/lock/LockFile.ts';
import { thisMac } from './main/lock/thisMac.ts';
import { dataRoot } from './main/paths.ts';
import { registerIpc } from './main/registerIpc.ts';
import { startReminders } from './main/reminder/startReminders.ts';
import { showDevIcon } from './main/showDevIcon.ts';
import { showWindow } from './main/showWindow.ts';

app.setName('Corgi Lesson Tracker');

function start(): void {
  const root = dataRoot();
  mkdirSync(root, { recursive: true });
  showDevIcon();
  const lock = new LockFile(path.join(root, 'open.lock'), thisMac());
  if (!askToOpenAnyway(lock)) {
    app.quit();
    return;
  }
  lock.take();
  app.on('quit', () => lock.release());
  const stores = new Stores(openDatabase(path.join(root, 'lessons.sqlite')));
  const config = new ConfigFile(path.join(root, 'config.json'));
  registerIpc(root, stores, config);
  createWindow();
  startReminders(stores, config);
  app.on('second-instance', showWindow);
  app.on('activate', showWindow);
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  // On a Mac the app stays open without its window, so the reminder still comes.
  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });

  void app.whenReady().then(() => {
    try {
      start();
    } catch (error) {
      dialog.showErrorBox('Can’t open your lessons', error instanceof Error ? error.message : String(error));
      app.quit();
    }
  });
}
