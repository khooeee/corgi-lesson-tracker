import { app, dialog } from 'electron';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { registerClassIpc } from './main/classes/registerClassIpc.ts';
import { ConfigFile } from './main/ConfigFile.ts';
import { createWindow } from './main/createWindow.ts';
import { openDatabase } from './main/db/openDatabase.ts';
import { Stores } from './main/db/Stores.ts';
import { registerEmailIpc } from './main/email/registerEmailIpc.ts';
import { registerFileIpc } from './main/files/registerFileIpc.ts';
import { dataRoot } from './main/paths.ts';
import { registerRevisionIpc } from './main/lessons/registerRevisionIpc.ts';
import { registerPracticeIpc } from './main/practices/registerPracticeIpc.ts';
import { registerIpc } from './main/registerIpc.ts';
import { registerReminderIpc } from './main/reminder/registerReminderIpc.ts';
import { startReminders } from './main/reminder/startReminders.ts';
import { showDevIcon } from './main/showDevIcon.ts';
import { showWindow } from './main/showWindow.ts';

app.setName('Corgi Lesson Tracker');

function start(): void {
  const root = dataRoot();
  mkdirSync(root, { recursive: true });
  const stores = new Stores(openDatabase(path.join(root, 'lessons.sqlite')));
  const config = new ConfigFile(path.join(root, 'config.json'));
  registerIpc(stores);
  registerClassIpc(stores);
  registerPracticeIpc(stores);
  registerFileIpc(root, stores);
  registerRevisionIpc(root, stores);
  registerEmailIpc(config);
  registerReminderIpc(stores, config);
  showDevIcon();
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
