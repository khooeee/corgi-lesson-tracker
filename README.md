# Corgi Lesson Tracker

Mac app that tracks weekly lessons, suggests when to revise each one and keeps lesson content, journals and revision notes together. It also tracks daily practice, such as piano or reading, holidays included.

## Install

You need a Mac with Apple Silicon (M1 or later).

1. Download the `.dmg` from the [latest release](../../releases/latest).
2. Open it and drag **Corgi Lesson Tracker** into Applications.

The app doesn't update itself. To update, quit it, then download the new version and replace the old one. Your data stays where it is.

**Compose in Gmail** needs [gog](https://github.com/openclaw/gogcli), signed in to your Google account with Gmail. Without it, everything else works.

## Run from source

You need [Node.js](https://nodejs.org) 22.18 or later.

```sh
npm install
npm start
```

To build the app yourself, run `npm run package` and copy it from `out/`, or `npm run make` for a `.dmg` in `out/make/`.

## Use

- **The corgi’s walk** shows how many of this week’s classes are done. The corgi heads home as you finish classes and naps when they’re all done. Skipped classes and classes that need no work don’t count. The scenery follows your Mac’s appearance and respects Reduce Motion.
- Click a **class** to add lesson content, write a journal entry or see its revision history. A class is late when its required journal or lesson content is still missing by its next class.
- **Still due from last week**: unfinished classes stay on the current week until their next class.
- **Unfinished weeks**, above the classes, has a button for each earlier week with classes that are late or to do. Click one to go there. On a later week, this week is listed too. A week drops off once its classes are done or skipped.
- **Email**, above the current week, shows the progress of each class. **Compose in Gmail** makes a draft to the address beside **To**, which the app remembers, and opens it in your browser for you to send. Or **Copy** it and paste it into Gmail, with its tables. It has classes still due from last week and this week's classes so far, with what is done in green and what isn't in red.
- **Edit class**, in a class's side panel, changes or removes it. A new day, or a new journal, revise or upload choice, starts in the week you choose, and earlier weeks stay as they were. Other changes show in every week. **Add class** is in the **⋯** menu above the week.
- **Upload lesson content** and **Journal** set the required work for a class. Tick **Revise** for separate revision suggestions.
- **Mark done** appears under **Status** when both required items are off, starting on the day of the class. It marks just that date. Click the class and choose **Undo** to clear it. These classes stay out of the corgi’s walk, email, reminders and unfinished weeks either way.
- **Lesson content**, **Journal** and each day under **Revision** take notes and any number of files and links. Any one of these marks the content or journal as done.
- **Links** open in your browser, and the app doesn't keep a copy of what they lead to.
- **Daily practice**: enter the minutes for each day, or tick it. An empty or zero past day shows as missed.
- **Add daily practice**, in the **⋯** menu above the week, adds something to do every day from its first day on, tracked in minutes or with a tick. That choice can't change later. Click a practice's name to change its name or first day, or to remove it. Removing stops it from today, and earlier days keep it.
- **Skip this class** skips one class. **Add holiday**, in the **⋯** menu, skips every class in a range of days, but not daily practice.
- **Set daily reminder**, in the **⋯** menu, turns the daily notification on or off and sets its time, 7pm to begin with. It only comes if something other than revising is waiting. The app must be open, though its window can be closed. **Show it now** shows it right away.

## Revision

On the current week, close the side panel to see **Let’s revise**. The corgi suggests up to three lessons a day across all weeks, counting revisions already logged today. Hard lessons come first, then the ones waiting longest. After you rate a suggestion, it stays on the list as **✓ Done today** with your rating until the next day. Click it to see the lesson again. Revision has no deadline and never holds up the weekly walk.

Click **Do more revision** to see every lesson you haven’t finished revising, even after the three daily suggestions. Lessons ready today come first, followed by the rest in order of their next revision date. You can revise early. Today’s lessons and lessons already revised today open their details instead. Close a lesson to return to the list.

Pick a suggestion or click **Revise** in the timetable. Review your saved work under **Lesson** and choose a revision date. You can fill in **What was revised?**, add files and paste links before rating how you did from memory. Each lesson starts with a one-day gap.

Your notes, files and links save under the selected date. If you leave before rating, choose **Edit lesson** or open the class to find the **Draft** under **Revision**. Rating the draft records the session and updates your schedule.

| Rating | What happened | When to revise again |
| --- | --- | --- |
| Hard | Needed help or couldn’t remember | Tomorrow |
| Good | Remembered with effort | Twice the last gap |
| Easy | Remembered easily | Four times the last gap |

The gap is the number of days since the previous revision, or since the lesson for your first revision. Each new interval starts on the day you actually revised and tops out at 60 days. Two consecutive Good or Easy ratings at least 14 days apart prompt you to consider finishing. Choose **Finish revising** or **Resume revising** for just that lesson at any time.

You can log an earlier day by changing **Revision date**. Each day after the lesson can have one rating. Change a rating in the lesson’s history to recalculate the suggestion. Click a date to fold away that day’s notes, files and links. Removing a day removes its rating and anything added to it.

When upgrading, lessons that met their old revision target stay finished. Earlier revisions keep all their saved work and show as **Unrated**. An unfinished lesson is ready again one day after its last unrated revision.

## Your data

Everything is in `~/corgi-lesson-tracker`, including the timetable in `lessons.sqlite`, copies of the files you add in `files/<class>/<day>/`, and settings in `config.json`. Back up that folder, and copy it to move to a new Mac. Set `CORGI_DATA_ROOT` to use another one.

To choose a sticker for a class or daily practice, add `"subjectAliases": { "Number Club": "math", "Ensemble": "music" }` alongside your other settings in `config.json`. Use the full name as it appears on the timetable. Capitalization doesn't matter. The name stays the same and only the sticker changes.

If you sync that folder between Macs, use the app on one at a time. While it is open, `open.lock` in the folder says on which Mac, and opening it on another one tells you so. Quit it on the first Mac and let the folder sync, or choose **Open Anyway** if it isn't running there, such as after a crash.

Updating the app can upgrade the database, and older versions of the app can't open it after that.

## Checks

```sh
npm run check
```

## Release

Push a version tag, and GitHub builds, signs and notarizes the `.dmg`, then publishes it as a release. The tag sets the app's version.

```sh
git tag v0.1.0 origin/main
git push origin v0.1.0
```

To try a build without releasing it, run the **Release** workflow by hand and download the `.dmg` from its page.

The workflow needs these repository secrets:

- `MACOS_CERTIFICATE`: a Developer ID Application certificate with its private key, as a `.p12` file in base64
- `MACOS_CERTIFICATE_PASSWORD`: the password of that `.p12` file
- `MACOS_NOTARY_KEY`: the contents of an App Store Connect API key, a `.p8` file
- `MACOS_NOTARY_KEY_ID` and `MACOS_NOTARY_ISSUER_ID`: that key's ID and issuer ID

## License

[MIT](LICENSE)
