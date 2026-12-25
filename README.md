# Corgi Lesson Tracker

Mac app that tracks a week of lessons: whether each class was journaled, revised on two later days, and has its recording or AI summary saved. It also logs minutes of piano for every day, holidays included.

Keep this repository private. The timetable, lesson files, recordings and the database never belong in it.

## Start

You need [Node.js](https://nodejs.org) 22.18 or later.

```sh
npm install
npm start
```

For an app you can keep in Applications, run `npm run package` and copy it from `out/`.

## Use

- **Classes**: click one to type or attach his journal, mark a day he revised, and add files. Two different days are needed, after the class and before its next one. Later days still count, marked late.
- **Still due from last week**: unfinished classes stay on the current week until their next class.
- **Piano**: enter the minutes for each day. An empty or zero past day shows as missed.
- **Skip this class** skips one class. **Add holiday** skips every class in a range of days, but not piano.
- **Evening reminder**: at 7pm, if something is waiting. The app must be open, though its window can be closed.

## Your data

Everything is in `~/corgi-lesson-tracker`: `lessons.sqlite`, which also holds the timetable, and copies of the files you add in `files/<class>/<day>/`. Back up that folder, and copy it to move to a new Mac. Set `CORGI_DATA_ROOT` to use another one.

The app can't edit the timetable yet. It is the `classes` table: one row per weekly class, with its weekday (1 is Monday), start and end times (24-hour, such as `15:30`), first day, and whether it needs a `recording` or `summary`.

## Checks

```sh
npm run check
```
