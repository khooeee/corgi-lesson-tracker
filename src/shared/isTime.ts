/** Whether a value is a time of day written as `HH:MM`, such as "19:00". */
export function isTime(value: unknown): value is string {
  return typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}
