import { localDate } from '../shared/localDate.ts';

/** The day it is now. */
export function today(): string {
  return localDate(new Date());
}
