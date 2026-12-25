/// <reference types="vite/client" />

import type { TrackerApi } from './shared/trackerApi';

declare global {
  interface Window {
    tracker: TrackerApi;
  }

  const MAIN_WINDOW_VITE_DEV_SERVER_URL: string | undefined;
  const MAIN_WINDOW_VITE_NAME: string;
}

export {};
