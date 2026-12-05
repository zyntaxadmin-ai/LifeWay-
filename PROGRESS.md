# Progress

## Phases

| Phase | Name | State |
| --- | --- | --- |
| 1 | Foundation | Finished |
| 2 | Routine | Finished |
| 3 | Workout | Next |
| 4 | Streak | Not started |
| 5 | Insights, Settings, security, backup | Not started |
| 6 | Onboarding, notifications, date handling, accessibility, final docs | Not started |

## What phase 1 delivered

- Config: `package.json`, `app.json`, `eas.json`, `tsconfig.json`, `babel.config.js`, Jest.
- App icon, adaptive icons, splash image and the SVG source.
- Manual GitHub Actions workflow and README build steps.
- Theme tokens (light and dark) and the shared components listed in the brief,
  plus `Icon` and `EmptyState`.
- SQLite client, migration runner, schema version 1 with seed data, and
  repositories with read queries (settings can also be written).
- Settings store, UI store, tracker registry.
- Tab shell with top bars; placeholder Routine, Workout, Streak, Insights and
  Settings screens.
- Date utilities, the day clock (foreground, midnight, timezone offset) and tests.

## What phase 2 delivered

- Routine tab: progress bar, week strip with sideways swipe, hour timeline, tick
  with fade and slide, add button, carried over card, day review.
- Task sheet: view, add, edit, delete (once, only this day, this and all upcoming).
- Templates: apply (skipping title and time duplicates), save a day, rename, edit
  items, delete.
- Focus screen: minutes stepper, countdown from the end timestamp, pause, resume,
  stop, finished state, saved sessions, end notification, screen kept awake, and
  return to an open session after the app is closed.
- Domain logic in `recurrence.ts`, `taskDraft.ts`, `focusTimer.ts`, with tests.
- New shared components: `AddButton`, `Dialog`, `Stepper`, `TextField`, `TimeField`.

## Verified

- Typecheck and 55 unit tests pass (dates, settings, migrations, recurrence,
  focus timer, routine storage), also under other timezones.
- The Android JavaScript bundle exports.
- The generated manifest has `android:allowBackup="false"`.
- Screens and components were reviewed in a temporary web preview at 360 wide.
- Phase 2 flows were clicked through in that preview, in light and partly in dark
  theme. The preview used a browser database in place of expo-sqlite.
- Not yet done: a cloud APK build and a run on an Android device. Notifications,
  keyboard behavior in sheets, Android back and gestures need a device.

## Decisions

- Expo SDK 58, React Native 0.88, TypeScript 6.
- Settings defaults not given in the brief: routine notifications on; workout,
  streak and review reminders off; 12-hour time; week starts Monday.
- Text grows with the system font setting up to 130 percent and stops there.
- Calendar day cells are 48 high; on a 360 wide screen they are about 47 wide.
- A long date title wraps after the weekday.
- Fonts and icons are imported one by one to keep the bundle small.
- Storage and overlay permissions are blocked in `app.json` because nothing uses them.
- The PNG assets are committed, so no icon generation workflow was needed.
- `SheetContainer` tracks whether it is open, because calling dismiss on a closed
  sheet stops it from opening again.
- Migration tests use the SQLite built into Node (`src/db/testing`).
- `lock`, `urge`, `onboarding` and the other settings screens are added in the
  phases that build them. Until onboarding exists
  the app opens on the first enabled tab.

### Phase 2

- A task's `end_date` is the last day it occurs. The brief says both "before
  end_date" and "set end_date to the day before"; this reading keeps that day.
- "This and all upcoming" removes the chosen day and later ones. Completions up to
  today are otherwise kept. A task with no history left is removed.
- Editing keeps the task id. A changed repeat rule starts today or later; completed
  past days stay listed. Past days that were not completed under the old rule are
  no longer listed. A changed title also shows on past days.
- A recurring task that has been ended is not offered under Carried over.
- Time is chosen with hour and minute steppers (minutes step by 5, any value can
  be typed). No date or time picker library was added.
- The focus end notification works from this phase, so notification permission is
  asked at the first timer start. `SCHEDULE_EXACT_ALARM` and `USE_EXACT_ALARM` are
  declared so it fires on time. Revisit before any Play Store release.
- The running timer is stored in the `settings` table under `active_focus`, so no
  schema change was needed. Leaving the Focus screen keeps it running; Routine
  shows a line to reopen it.
- Writes go through one queue (`src/db/write.ts`, `src/store/mutate.ts`).

## Open items

- The reminder switch saves the flag only. Nothing is scheduled until phase 6.
- Contrast: some colors fixed by the brief are below 4.5:1. They are used as
  specified. Ratios and values that would pass:

  | Pair | Now | Could use |
  | --- | --- | --- |
  | Light caption on white / backgroundAlt | 4.35 / 4.09 | `#667285` (4.87 / 4.57) |
  | Light slip text on slip fill | 3.38 | `#56657B` (4.59) |
  | Light primary text on primaryTint | 4.12 | `#2A63C7` (4.94) |
  | Dark primary text on background / surface / tint | 3.76 / 3.37 / 2.94 | `#79A6F0` for text only (7.20 / 6.46 / 5.63) |

- The manifest still requests `INTERNET`, which Expo adds by default. The app makes
  no network calls. Removing the permission would enforce that; test on a device
  first.
- Phone-to-phone transfer on Android 12+ is not blocked by `allowBackup=false`.
  A small config plugin with data extraction rules could exclude it.
- `app.json` has no EAS project ID until the owner adds it (see README).

## Next phase

Phase 3, Workout, as described in the brief. `Stepper`, `TextField`, `Dialog`,
`mutate` and the timestamp approach in `focusTimer.ts` are there to reuse.
