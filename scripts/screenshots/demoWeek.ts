import { openDatabase } from '../../src/main/db/openDatabase.ts';
import { Stores } from '../../src/main/db/Stores.ts';
import { readWeek } from '../../src/main/lessons/readWeek.ts';
import { addDays } from '../../src/shared/addDays.ts';
import type { RevisedDay } from '../../src/shared/lesson.ts';
import type { Week } from '../../src/shared/week.ts';

const monday = '2026-05-11';
const date = (weekday: number) => addDays(monday, weekday - 1) as RevisedDay;

/** Fictional snapshots of the same week. Never open the app's data folder or settings. */
export function demoWeek(day: 'Thursday' | 'Friday'): Week {
  const today = date(day === 'Thursday' ? 4 : 5);
  const db = openDatabase(':memory:');
  try {
    const stores = new Stores(db);
    const { classes, lessons, practices } = stores;

    function lesson(weekday: number, hour: number, name: string, content: string, journal: string) {
      const classId = classes.add({
        name, weekday, startsAt: `${hour}:00`, endsAt: `${hour + 1}:00`, startsOn: monday,
        journal: true, revise: true, upload: true,
      });
      const ref = { classId, date: date(weekday) };
      if (ref.date <= today) lessons.saveNotes(ref, 'content', content);
      // The art journal is still to do on Thursday. By Friday all five classes are done.
      if (ref.date < today || day === 'Friday') lessons.saveNotes(ref, 'journal', journal);
      return ref;
    }

    const science = lesson(1, 16, 'Science Lab', 'Test paper bridges.', 'The folded bridge held 28 coins!');
    const robotics = lesson(2, 17, 'Robotics', 'Follow a line with a light sensor.', 'Lowering the sensor helped.');
    const geography = lesson(3, 16, 'Geography', 'Trace a river to the sea.', 'I made a delta in a tray of sand.');
    lesson(4, 17, 'Art Studio', 'Paint a sunset.', 'The yellow and pink made peach.');
    lesson(5, 16, 'Guitar', 'Change from G to C.', 'I can switch without pausing.');

    lessons.rateRevision(science, date(2), 'Good');
    lessons.rateRevision(robotics, date(4), 'Good');
    if (day === 'Friday') {
      lessons.rateRevision(science, date(4), 'Easy');
      lessons.rateRevision(geography, date(5), 'Good');
    }

    practices.add({ name: 'Piano', tracks: 'minutes', startsOn: monday });
    practices.add({ name: 'Reading', tracks: 'tick', startsOn: monday });
    const [piano, reading] = practices.all();
    for (const [index, minutes] of [20, 30, 15, 25, 30].entries()) {
      const on = date(index + 1);
      if (on > today) break;
      practices.setAmount(piano.id, on, minutes);
      practices.setAmount(reading.id, on, 1);
    }
    return readWeek(stores, monday, today, {});
  } finally {
    db.close();
  }
}
