import { utcDate } from './utcDate.ts';

/** Whether a value is a real day written as `YYYY-MM-DD`. */
export function isDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const day = utcDate(value);
  return !Number.isNaN(day.getTime()) && day.toISOString().startsWith(value);
}
