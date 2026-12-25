import { contextBridge, ipcRenderer } from 'electron';
import type { TrackerApi } from './shared/trackerApi';

const api: TrackerApi = {
  getWeek: (monday) => ipcRenderer.invoke('week:get', monday),
  saveNotes: (lesson, part, text) => ipcRenderer.invoke('notes:save', lesson, part, text),
  addRevision: (lesson, day) => ipcRenderer.invoke('revision:add', lesson, day),
  removeRevision: (lesson, day) => ipcRenderer.invoke('revision:remove', lesson, day),
  setSkipped: (lesson, skipped) => ipcRenderer.invoke('lesson:skip', lesson, skipped),
  addFiles: (lesson, part) => ipcRenderer.invoke('files:add', lesson, part),
  addLink: (lesson, part, address) => ipcRenderer.invoke('links:add', lesson, part, address),
  openFile: (id) => ipcRenderer.invoke('files:open', id),
  removeFile: (id) => ipcRenderer.invoke('files:remove', id),
  addClass: (details) => ipcRenderer.invoke('class:add', details),
  editClass: (lesson, details, from) => ipcRenderer.invoke('class:edit', lesson, details, from),
  removeClass: (classId, from) => ipcRenderer.invoke('class:remove', classId, from),
  addHoliday: (holiday) => ipcRenderer.invoke('holiday:add', holiday),
  removeHoliday: (id) => ipcRenderer.invoke('holiday:remove', id),
  setPiano: (date, minutes) => ipcRenderer.invoke('piano:set', date, minutes),
  getGmailSetup: () => ipcRenderer.invoke('email:setup'),
  saveEmailTo: (to) => ipcRenderer.invoke('email:save-to', to),
  composeEmail: (draft) => ipcRenderer.invoke('email:compose', draft),
};

contextBridge.exposeInMainWorld('tracker', api);
