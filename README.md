# Corgi Lesson Tracker

Mac app that tracks a week of lessons: whether each class was journaled, revised on enough later days, and has its content saved, such as a recording or a summary. Each of these can have notes, files and links. It also logs minutes of piano for every day, holidays included.

Keep this repository private. The timetable, lesson files, recordings and the database never belong in it.

## Start

You need [Node.js](https://nodejs.org) 22.18 or later.

```sh
npm install
npm start
```

For an app you can keep in Applications, run `npm run package` and copy it from `out/`.

**Compose in Gmail** needs [gog](https://github.com/openclaw/gogcli), signed in to your Google account with Gmail. Without it, everything else works.

## Use

- **Classes**: click one to add its lesson content, the journal, and the days it was revised. Each class needs its own number of different days, after the class and before its next one. Later days still count, marked late.
- **Still due from last week**: unfinished classes stay on the current week until their next class.
- **Email**, above the current week, shows the progress of each class. **Compose in Gmail** makes a draft to the address beside **To**, which the app remembers, and opens it in your browser for you to send. Or **Copy** it and paste it into Gmail, with its tables. It has classes still due from last week and this week's classes so far, with what is done in green and what isn't in red.
- **Edit class**, in a class's side panel, changes or removes it. A new day, or a new journal, revise or upload choice, starts in the week you choose, and earlier weeks stay as they were. Other changes show in every week. **Add class** is above the week.
- **Upload lesson content**, **Journal** and **Revise**, in the class form, set what a class needs. Beside **Revise**, pick how many days, from 1 to 5. With all three off, it only shows on its day: it is never due and isn't counted.
- **Lesson content**, **Journal** and each day under **Revised**, in a class's side panel, take notes and any number of files and links. Any one of these marks the content or journal as done. A revised day counts even with nothing added.
- **Revised**: every day starts open. Click its date to fold it away. Removing a day also removes what was added to it, after asking.
- **Links** open in your browser, and the app doesn't keep a copy of what they lead to.
- **Piano**: enter the minutes for each day. An empty or zero past day shows as missed.
- **Skip this class** skips one class. **Add holiday** skips every class in a range of days, but not piano.
- **Evening reminder**: at 7pm, if something is waiting. The app must be open, though its window can be closed.

## Your data

Everything is in `~/corgi-lesson-tracker`: `lessons.sqlite`, which also holds the timetable, copies of the files you add in `files/<class>/<day>/`, and who the email goes to in `config.json`. Back up that folder, and copy it to move to a new Mac. Set `CORGI_DATA_ROOT` to use another one.

Updating the app can upgrade the database, and older versions of the app can't open it after that.

## Checks

```sh
npm run check
```
