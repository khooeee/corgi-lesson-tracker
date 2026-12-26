import { addDays } from '../../../shared/addDays';
import { utcDate } from '../../../shared/utcDate';
import type { GardenPage } from '../../../shared/week';

const dates = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

export function pageDate({ monday }: GardenPage) {
  return dates.formatRange(utcDate(monday), utcDate(addDays(monday, 6)));
}
