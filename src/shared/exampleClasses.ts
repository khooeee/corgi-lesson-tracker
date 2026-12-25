import type { WeeklyClass } from './weeklyClass.ts';

/** An invented timetable for the tests. */
export const exampleClasses = {
  pottery: { id: 'pottery', name: 'Pottery', weekday: 1, time: '9am', startsOn: '2030-01-07', upload: { kind: 'recording', readyAfterDays: 0 } },
  drums: { id: 'drums', name: 'Drums', weekday: 3, time: '', startsOn: '2030-01-07', upload: { kind: 'summary', readyAfterDays: 1 } },
  chess: { id: 'chess', name: 'Chess', program: 'Club', weekday: 5, time: '', startsOn: '2030-01-07' },
} satisfies Record<string, WeeklyClass>;
