import { ipcMain, type IpcMainInvokeEvent } from 'electron';
import type { TrackerApi } from '../shared/trackerApi.ts';

type Answer<Name extends keyof TrackerApi> = Awaited<ReturnType<TrackerApi[Name]>>;

/** Answers a method of `window.tracker`. `src/preload.ts` asks for it by the same name, with the same arguments. */
export function handle<Name extends keyof TrackerApi>(
  name: Name,
  answer: (event: IpcMainInvokeEvent, ...args: Parameters<TrackerApi[Name]>) => Answer<Name> | Promise<Answer<Name>>,
): void {
  ipcMain.handle(name, (event, ...args) => answer(event, ...(args as Parameters<TrackerApi[Name]>)));
}
