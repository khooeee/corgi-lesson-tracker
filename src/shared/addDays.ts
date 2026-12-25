/** The day `count` days after `date`. Days are `YYYY-MM-DD` strings everywhere, so they sort and compare as text. */
export function addDays(date: string, count: number): string {
  const day = new Date(`${date}T00:00:00Z`);
  day.setUTCDate(day.getUTCDate() + count);
  return day.toISOString().slice(0, 10);
}
