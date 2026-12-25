# Corgi Lesson Tracker

Mac app that tracks a week of lessons: whether each class was journaled, revised on two later days, and has its recording or summary saved, as a file or a link. It also logs minutes of piano for every day, holidays included.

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
- **Edit class**, in a class's side panel, changes or removes it. A new day, or a new journal, revise or upload choice, starts in the week you choose, and earlier weeks stay as they were. Other changes show in every week. **Add class** is above the week.
- **Upload lesson content**, **Journal** and **Revise**, in the class form, set what a class needs. With both boxes off and nothing to upload, it only shows on its day: it is never due and isn't counted.
- **Recording** or **Summary**, in a class's side panel, takes a file or a link. A link opens in your browser, and the app doesn't keep a copy of what it leads to.
- **Piano**: enter the minutes for each day. An empty or zero past day shows as missed.
- **Skip this class** skips one class. **Add holiday** skips every class in a range of days, but not piano.
- **Evening reminder**: at 7pm, if something is waiting. The app must be open, though its window can be closed.

## Your data

Everything is in `~/corgi-lesson-tracker`: `lessons.sqlite`, which also holds the timetable, and copies of the files you add in `files/<class>/<day>/`. Back up that folder, and copy it to move to a new Mac. Set `CORGI_DATA_ROOT` to use another one.

Updating the app can upgrade the database, and older versions of the app can't open it after that.

## Checks

```sh
npm run check
```
