/** Whether to remind each day, and when. */
export interface ReminderSetting {
  on: boolean;
  /** The time of day, as `HH:MM`. */
  at: string;
}
