/** The time it is on this computer's clock, as `HH:MM`. */
export function localTime(now: Date): string {
  return now.toTimeString().slice(0, 5);
}
