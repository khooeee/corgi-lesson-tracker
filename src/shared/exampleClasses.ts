import type { WeeklyClass } from './weeklyClass.ts';

/** An invented timetable for the tests. */
export const exampleClasses = {
  pottery: { id: 'pottery', name: 'Pottery', weekday: 1, startsAt: '09:00', endsAt: '10:30', startsOn: '2030-01-07', journal: true, revise: true, from: '2030-01-07', to: null, upload: { kind: 'recording', readyAfterDays: 0 } },
  drums: { id: 'drums', name: 'Drums', weekday: 3, startsAt: '16:00', endsAt: null, startsOn: '2030-01-07', journal: true, revise: true, from: '2030-01-07', to: null, upload: { kind: 'summary', readyAfterDays: 1 } },
  chess: { id: 'chess', name: 'Chess', program: 'Club', weekday: 5, startsAt: null, endsAt: null, startsOn: '2030-01-07', journal: true, revise: true, from: '2030-01-07', to: null },
} satisfies Record<string, WeeklyClass>;
