import { app, Notification } from 'electron';
import { showWindow } from '../showWindow.ts';

/** The one on screen. A collected notification stops answering clicks. */
let shown: Notification | null = null;

/** Shows the evening notification. Where macOS refuses it, the Dock icon bounces until the app is opened. */
export function showReminder(body: string): void {
  const bounce = () => app.dock?.bounce('critical');
  if (!Notification.isSupported()) {
    bounce();
    return;
  }
  shown = new Notification({ title: 'Lessons today', body });
  shown.on('click', showWindow);
  shown.on('failed', bounce);
  shown.show();
}
