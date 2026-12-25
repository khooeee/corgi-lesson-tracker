import type { Practice } from './practice.ts';

/** Whether a practice is expected on a day. It is every day, holidays included, from its first day until it is removed. */
export function isPracticeDay({ startsOn, endsOn }: Pick<Practice, 'startsOn' | 'endsOn'>, date: string): boolean {
  return date >= startsOn && (endsOn === null || date <= endsOn);
}
