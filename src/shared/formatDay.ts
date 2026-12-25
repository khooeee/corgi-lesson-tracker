const format = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });

/** Such as "Mon, Jan 4". */
export function formatDay(date: string): string {
  return format.format(new Date(`${date}T00:00:00Z`));
}
