import type { WeeklyClass } from './weeklyClass.ts';

/** Such as "7am", "10–11:30am" or "11am–3:30pm". Empty when the time isn't known. */
export function formatClassTime({ startsAt, endsAt }: Pick<WeeklyClass, 'startsAt' | 'endsAt'>): string {
  if (!startsAt) return '';
  const half = (time: string) => (time < '12:00' ? 'am' : 'pm');
  const clock = (time: string) => {
    const [hour, minute] = time.split(':');
    return `${Number(hour) % 12 || 12}${minute === '00' ? '' : `:${minute}`}`;
  };
  if (!endsAt) return clock(startsAt) + half(startsAt);
  const startHalf = half(startsAt) === half(endsAt) ? '' : half(startsAt);
  return `${clock(startsAt)}${startHalf}–${clock(endsAt)}${half(endsAt)}`;
}
