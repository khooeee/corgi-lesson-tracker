const TIME = /^(\d{1,2})(?::(\d{2}))?(am|pm)?$/;

/**
 * Reads the text times of version 2 files, such as "7am" or "10–11:30am", as 24-hour ones.
 * Anything else, such as "Morning", has no time.
 */
export function parseClassTime(text: string): { startsAt: string | null; endsAt: string | null } {
  const [start, end, ...rest] = text.split('–').map((part) => TIME.exec(part.trim()));
  // A start without am or pm shares the end's.
  const lastHalf = (end ?? start)?.[3];
  if (!start || end === null || rest.length || !lastHalf) return { startsAt: null, endsAt: null };

  const clock = ([, hour, minute = '00', half = lastHalf]: RegExpExecArray) =>
    `${String((Number(hour) % 12) + (half === 'pm' ? 12 : 0)).padStart(2, '0')}:${minute}`;
  return { startsAt: clock(start), endsAt: end ? clock(end) : null };
}
