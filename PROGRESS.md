# Progress

## Phases

| Phase | Name | State |
| --- | --- | --- |
| 1 | Foundation | Finished |
| 2 | Routine | Next |
| 3 | Workout | Not started |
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

## Verified

- Typecheck and unit tests pass (dates, settings, migrations), also under
  several timezones.
- The Android JavaScript bundle exports.
- The generated manifest has `android:allowBackup="false"`.
- Screens and components were reviewed in a temporary web preview at 360 wide.
- Not yet done: a cloud APK build and a run on an Android device.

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
- `lock`, `urge`, `onboarding`, `focus`, the other settings screens and
  `src/services` are added in the phases that build them. Until onboarding exists
  the app opens on the first enabled tab.

## Open items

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

Phase 2, Routine: tasks, recurrence, week strip, timeline, add and edit sheet,
carry-over, templates, review sheet, focus timer. The reminder flag is stored now
and scheduled in phase 6.
