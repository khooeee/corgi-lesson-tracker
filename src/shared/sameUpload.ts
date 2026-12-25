import type { ClassUpload } from './weeklyClass.ts';

export function sameUpload(one: ClassUpload | undefined, other: ClassUpload | undefined): boolean {
  return one?.kind === other?.kind && one?.readyAfterDays === other?.readyAfterDays;
}
