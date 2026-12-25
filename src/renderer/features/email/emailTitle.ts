import { formatDay } from '../../../shared/formatDay';
import type { Week } from '../../../shared/week';

/** The first line of a week's email, and its subject. */
export function emailTitle(week: Week): string {
  return `Progress for ${formatDay(week.monday)} – ${formatDay(week.sunday)}`;
}
