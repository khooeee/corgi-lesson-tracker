# Corgi Lesson Tracker

Electron app for a family's lessons: weekly classes with journaling, revision and uploads, plus daily practice, such as piano.

## Checks

- `npm run typecheck` — TypeScript check.
- `npm run package` — Electron Forge package build.
- `npm run check` — all of the above.
- `node --test scripts/garden.test.ts` — garden progress, backfill and seasonal stories.

## Demo screenshots

- `npm run screenshots` — rebuild the renderer and refresh the day, night and X card PNGs in `out/demo-x/`. `scripts/screenshots/demoWeek.ts` supplies fictional data in memory. Never use the family’s data for screenshots.

## Code map

- `~/corgi-lesson-tracker/` — everything the app saves, outside the repo: `lessons.sqlite`, including the timetable, `files/`, and the settings in `config.json`, which `src/main/ConfigFile.ts` reads and the user edits by hand. `CORGI_DATA_ROOT` replaces it.
- `src/main/lock/` — `open.lock` in the data folder, which says which Mac has the lessons open, and the question when it is another one. It is for a folder synced between Macs. On one Mac, Electron's own lock in `src/main.ts` brings the open window forward instead.
- `src/main/db/ClassStore.ts`, `src/shared/weeklyClass.ts` — the timetable. `classes` holds names and times, the same in every week. `schedules` holds days, journal and upload requirements and whether to suggest revision, one row per stretch of days they stay the same.
- `src/main/classes/` — adding, editing and removing classes, and refusing a change that would hide saved work. `src/shared/scheduleChanges.ts` says what an edit changes from a chosen week on. `src/shared/classProblem.ts` checks a filled-in class.
- `src/shared/practice.ts`, `src/shared/practiceDay.ts`, `src/main/practices/`, `src/main/db/PracticeStore.ts` — daily practice: the types, whether a day is done or missed, adding, editing, removing and filling in a day, and saving. Each practice tracks minutes or a tick.
- `src/shared/buildLesson.ts` — journal and upload requirements determine weekly progress. Classes with no required work can be marked done per date in `done_marks`. Revision is independent of the walk and unfinished weeks.
- `src/shared/revisionPlan.ts` and `revisionSuggestions.ts` — each lesson’s next day, finish prompt and daily suggestions. `src/main/lessons/registerRevisionIpc.ts` saves ratings in `revisions` and per-lesson stops in `finished_revisions`. `src/renderer/panel/PanelHint.tsx` offers the daily picks and **Do more revision** to see all unfinished revisions across weeks. `features/lesson/RevisionSession.tsx` shows lesson materials, the revision date and rating choices together, and `RevisionSection.tsx` manages history and finishing or resuming.
- `src/shared/hasContent.ts`, `src/shared/partLabel.ts`, `src/shared/contentSummary.ts` — the parts of a lesson: its content (a recording, a summary or both), journal, and each day it was revised, named by that day. Notes, files and links all belong to a part. `src/shared/revisionHistory.ts` includes draft days with saved work but no revision record. Only recorded days count toward the schedule.
- `src/shared/lesson.ts`, `src/shared/week.ts`, `src/shared/trackerApi.ts` — the types, and the typed `window.tracker` bridge. To add a method, add it to `TrackerApi`, name it in `src/preload.ts`, and answer it with `handle` from `src/main/handle.ts`.
- `src/main.ts`, `src/main/createWindow.ts`, `src/main/showWindow.ts`, `src/main/registerIpc.ts` — Electron entry, window, and registering the IPC handlers, which are in a `register…Ipc.ts` beside what they do.
- `assets/` — the app icon: `icon.icns` for the packaged app, and `icon.png`, which `src/main/showDevIcon.ts` puts in the Dock under `npm start`. Make both from the same picture.
- `.github/workflows/release.yml` — builds, signs, notarizes and publishes the `.dmg` when a `v*` tag is pushed. Run by hand, it only builds one to download. `forge.config.ts` signs with the Developer ID the workflow passes in, or ad hoc without one.
- `.agents/skills/bump-patch/SKILL.md` — releases a patch on request by tagging `origin/main` with the next patch version after the latest GitHub release.
- `src/main/db/` — the tables in `schema.ts`, opening the database, and one store per kind of record.
- `src/main/lessons/` — joins the timetable with what was saved into a week, finds earlier weeks with classes to finish, and adds and removes revised days.
- `src/main/files/` — copying, opening and removing a lesson's files and links. Both are rows in `files`. `src/shared/webAddress.ts` checks a link.
- `src/renderer/App.tsx`, `useWeek.ts`, `useAutosave.ts` — layout, loading and saving, and fields that save themselves.
- `src/renderer/storybook/` — the corgi's walk through the week, subject stickers, and artwork for day and night. `SubjectSticker.tsx` matches class and practice names, including local `subjectAliases` from `config.json` loaded with the week. `styles.css` sets the colors and type. The class and practice tables have their own styles in `features/week/` and `features/practice/`.
- `src/shared/weekProgress.ts` counts the walk and the weekly reward. `src/main/lessons/growGarden.ts` and `src/main/db/GardenStore.ts` keep permanent pages in discovery order, including earlier completed weeks. `src/renderer/storybook/garden/` has **My Garden**, **My Storybook** and the seasonal adventures. Keep each season’s episode order stable: it determines existing pages. The illustrations are in `storybook/art/garden/`.
- `src/renderer/storybook/preview/` — the hidden ⌘⇧G garden preview. Keep its fictional progress, story and appearance choices in the renderer only, separate from the family’s data.
- `src/renderer/MenuButton.tsx` — a ⋯ button and its menu, such as the one above the week with the Add items.
- `src/renderer/panel/` — the hint when nothing is open, the side panel's frame, a form with its buttons, and removing after asking. `src/renderer/form.ts` lists the forms that `App.tsx` can show there.
- `src/renderer/features/` — `week/` (page, class table, and the buttons to unfinished weeks), `lesson/` (side panel, where `SectionCard.tsx` frames each section, `PartSection.tsx` is the content or journal one, `SectionStatus.tsx` is a section's status, also used in the class table, and `PartFields.tsx` is the notes, files and links of one part), `classes/` (add and edit forms, in the same place), `practice/` (the daily practice table, and its add and edit forms in the side panel's place), and `holidays/` (the list, and the add form in the side panel's place).

## Conventions

- Never commit the timetable, lesson files, recordings or a database, and keep real class, teacher and school names out of code, commits and pull requests.
- Days are `YYYY-MM-DD` text in local time. Compare them as text and move between them with `addDays`.
- Lessons are not stored. They come from the timetable, and records point to a class id and a day. Never change or reuse a class id, so a removed class keeps its `classes` row.
- Raise `VERSION` in `openDatabase.ts` when the tables in `schema.ts` change, and upgrade existing files there. Upgrades start from version 12: older files are refused.
- A practice is expected every day from its first day until it is removed. Holidays and skips never apply to it. Removing one keeps its earlier days.
- Exams, papers and grades are left out on purpose.
- Keep files focused and under ~300 lines; prefer one export per file.
