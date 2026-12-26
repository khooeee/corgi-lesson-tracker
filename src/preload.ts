import { contextBridge, ipcRenderer } from 'electron';
import type { TrackerApi } from './shared/trackerApi';

/** Every method, checked against `TrackerApi`. Each is passed on by its name, for `src/main/handle.ts` to answer. */
const methods: Record<keyof TrackerApi, true> = {
  getWeek: true,
  saveNotes: true,
  rateRevision: true,
  setRevisionFinished: true,
  removeRevision: true,
  setSkipped: true,
  setMarkedDone: true,
  addFiles: true,
  addLink: true,
  openFile: true,
  removeFile: true,
  addClass: true,
  editClass: true,
  removeClass: true,
  addHoliday: true,
  removeHoliday: true,
  addPractice: true,
  editPractice: true,
  removePractice: true,
  setPracticeDay: true,
  getGmailSetup: true,
  saveEmailTo: true,
  composeEmail: true,
  getReminder: true,
  saveReminder: true,
  showReminder: true,
};

const ask = (name: string) => [name, (...args: unknown[]) => ipcRenderer.invoke(name, ...args)] as const;

contextBridge.exposeInMainWorld('tracker', Object.fromEntries(Object.keys(methods).map(ask)));
