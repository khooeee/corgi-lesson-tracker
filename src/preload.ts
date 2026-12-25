import { contextBridge, ipcRenderer } from 'electron';
import type { TrackerApi } from './shared/trackerApi';

const api: TrackerApi = {
  getWeek: (monday) => ipcRenderer.invoke('week:get', monday),
  saveJournal: (lesson, text) => ipcRenderer.invoke('journal:save', lesson, text),
  addRevision: (lesson, date) => ipcRenderer.invoke('revision:add', lesson, date),
  removeRevision: (lesson, date) => ipcRenderer.invoke('revision:remove', lesson, date),
  setSkipped: (lesson, skipped) => ipcRenderer.invoke('lesson:skip', lesson, skipped),
  addFiles: (lesson, kind) => ipcRenderer.invoke('files:add', lesson, kind),
  addLink: (lesson, kind, address) => ipcRenderer.invoke('links:add', lesson, kind, address),
  openFile: (id) => ipcRenderer.invoke('files:open', id),
  removeFile: (id) => ipcRenderer.invoke('files:remove', id),
  addClass: (details) => ipcRenderer.invoke('class:add', details),
  editClass: (lesson, details, from) => ipcRenderer.invoke('class:edit', lesson, details, from),
  removeClass: (classId, from) => ipcRenderer.invoke('class:remove', classId, from),
  addHoliday: (holiday) => ipcRenderer.invoke('holiday:add', holiday),
  removeHoliday: (id) => ipcRenderer.invoke('holiday:remove', id),
  setPiano: (date, minutes) => ipcRenderer.invoke('piano:set', date, minutes),
};

contextBridge.exposeInMainWorld('tracker', api);
