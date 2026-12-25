/** A `YYYY-MM-DD` day as a `Date`, at midnight UTC so clock changes never move it. */
export function utcDate(date: string): Date {
  return new Date(`${date}T00:00:00Z`);
}
