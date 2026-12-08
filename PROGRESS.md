# Progress

## Phases

| Phase | Name | State |
| --- | --- | --- |
| 1 | Foundation | Finished |
| 2 | Routine | Finished |
| 2.5 | UI rework | Finished |
| 3 | Workout | Finished |
| 4 | Streak | Finished |
| 5 | Insights, Settings, security, backup | Finished |
| 6 | Onboarding, notifications, date handling, accessibility, final docs | Finished |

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

## What phase 2.5 delivered

- Tokens rebuilt to section 13 of the brief: tinted background, white cards with
  soft depth, deep blue hero, new shape, type and motion values.
- Shared components rebuilt: `Button`, `Chip`, `SegmentedControl`, `Card`,
  `ProgressBar`, `SheetContainer`, `TickCircle`, `Toggle`, `TopBar`, `Screen`,
  `AddButton`, `TextField`, `TimeField`, `Stepper`, `Dialog`, `ListRow`.
- New: `TaskCard`, `FloatingTabBar`, `ToggleTile`, `DayCircle`, `Rise`.
- Routine screen: date header, rank card, week strip of cards, day heading with
  progress, carried over card, one card per task ordered by time with done last,
  virtualized list.
- Add task sheet: quick picks, time field with the system picker, repeat beside it,
  day circles, reminder and important tiles, Save at the top, remembered repeat,
  save and add another.
- Templates, review, carried over and focus restyled.
- The rank card shows a fixed placeholder (Warrior, 0 Aura) until phase 5.

## What phase 3 delivered

- Workout tab: today card (Yes, Rest day, Change, Clear), optional details sheet,
  current and longest streak, this month, weekly goal ring, month calendar with a
  day sheet, 12 week bar chart, history with type filters.
- Domain logic in `workoutStreak.ts` with tests; workout writes and a storage test.
- `Button` gained three forms for use on a deep blue card.

## What phase 4 delivered

- Streak tab: current streak card (Mark today clean, I slipped, Change), Urge mode
  button, days not marked card, four stats, month calendar with a day sheet,
  patterns card, milestone badges, habit name under the title when set and shown.
- Slip sheet with optional time of day, mood, trigger and place (presets and Other).
- Urge mode: 60 seconds of breathing, a 10 minute countdown, the replacement list
  with ticks, and a sheet to add, rename, reorder and delete items.
- Domain logic in `cleanStreak.ts` and `urge.ts` with tests; streak storage tests.
- `Button` gained `outlinePrimary`; `TopBar` gained `subtitle`; two chevron icons.

## Verified

Phase 4:

- Typecheck and 97 unit tests pass. The Android JavaScript bundle exports.
- The Streak tab (light and dark), slip sheet, restart line, confirmation, both
  urge steps and the list sheet were looked at in a temporary web preview at 360
  wide, with sample data in a browser database.
- Not done: a cloud APK build or a device run. Breathing motion, keeping the
  screen awake, keyboard in sheets, Android back and reopening after the app is
  killed need a device.

Phase 3:

- Typecheck and 76 unit tests pass.
- The Android JavaScript bundle exports.
- The Workout tab, logging Yes and saving details were looked at in a temporary
  web preview at 360 wide, light theme, with sample data in a browser database.
- Not done: dark theme look, a cloud APK build or a device run.


Phase 2.5:

- Typecheck and 61 unit tests pass.
- The Android JavaScript bundle exports.
- Routine, add task, templates, review and focus were looked at in a temporary web
  preview at 360 wide, in light theme; Routine also in dark. The preview used a
  browser database in place of expo-sqlite.
- Not done: a cloud APK build or a device run. The system time picker, motion
  smoothness, shadows, keyboard in sheets and Android back need a device.

Earlier phases:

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

### Phase 2.5

- The design canvas linked in the brief could not be opened, so the written spec in
  section 13 was followed.
- Existing data models and domain rules are unchanged. Two additions serve the new
  UI: `orderForDay` (the same comparison, over the whole day) and the remembered
  repeat choice, stored in the `settings` table under `last_repeat`.
- Added `@react-native-community/datetimepicker` for the system time picker. It was
  replaced after phase 6 by Life Line's own picker (`TimePickerDialog`) and removed.
- The floating tab bar is up to 290 wide and narrows on small screens (256 at 360)
  so the add button fits beside it.
- Section 13 gives light colors only. Dark theme keeps the section 4 dark base with
  the new shapes. `control`, `border`, `divider` and the on-deep colors are chosen
  here.
- Quick pick times: Wake up 06:00, Drink water 09:00, Exercise 17:00, Study 19:00,
  Sleep 22:30.
- Cards that change place glide using a transform only (`SlidingCell`). The tick
  still draws with its stroke, as the brief asks.
- The rank card gradient is drawn with react-native-svg; no gradient library.
- The focus minutes control keeps its stepper. "No steppers" applies to task time.

### Phase 3

- Section 13 replaces the full width 56 high Yes button: today is a deep blue card
  with a white Yes pill and an outlined Rest day.
- Choosing the same status again keeps its details; a different status replaces
  the entry.
- History includes rest days under All. A done row opens its details; a rest row
  opens the day sheet. Status of any past day is changed from the calendar.
- Duration steps by 5 up to 600 minutes; the note is limited to 80 characters.
- The weekly goal is read from settings; its editor arrives in phase 5.

### Phase 4

- No schema change. Tracking starts the first time the Streak tab is opened
  (onboarding arrives in phase 6). Days before the start cannot be marked.
- Days left unmarked within the last seven neither add to nor end a streak, in both
  current and best streak. Older ones end it.
- Clean rate counts today as a tracked day even before it is marked.
- Pattern shares are of slips that have a time, trigger or place. Trigger and place
  read "Common trigger: Phone."
- Milestones show as reached against the current streak.
- Slip in the unmarked days card saves at once; details can be added from the
  calendar.
- Section 13 replaces the full width buttons: actions sit on the deep blue card.
  Urge mode is an outlined button directly under it.
- The running urge session is stored in the `settings` table under `active_urge`.
  Leaving with back keeps it; Close and I'm okay now end it. It reopens after a
  cold start and is dropped an hour after it finishes.

## What phase 5 delivered

- Insights: Week/Month, one observation sentence, a section per feature with a line
  chart. The Streak section and slip-based observation are hidden while its lock is
  closed.
- Aura: `point_events` table (schema v2). Events are recomputed from the logs and
  diffed into storage (unique key date, source, ref), so settlement is idempotent.
  Daily caps +60 / -30. Running floor of 0 with a 50 point demotion buffer.
  `aura_from` is stored per feature, so days a feature was off never cost Aura.
  Rank screen has ten data-driven emblems; the rank card reads real data.
- Security: PIN is a salted SHA-256 in secure store. Wait after every 5th failure
  (30 s, doubling); Forgot PIN after 3. Lock on cold start and after 30 s in the
  background. Streak lock is separate: closes on any background event and after 60 s
  away from the tab. Setting a PIN from the Streak toggle only locks Streak.
  Removing the PIN turns off all locks. Recents privacy blocks screenshots and
  covers the app when not active.
- Backup: JSON export and validated import, applied in one transaction. Lock
  settings, `onboarded`, `last_backup_at`, `active_focus`, `active_urge` and
  `aura_rank_seen` are local only. Reset needs a typed DELETE.
- Settings: Security, Notifications, Preferences, Streak, Data, About.
- Recovery note: part of this phase's earlier files was overwritten once by mistake
  and was restored from the test cache. Typecheck, 170 tests and the Android
  bundle export pass.

## What phase 6 delivered

- Onboarding: three screens (welcome, choose features with an optional private habit
  name, lock and reminders), a thin progress bar, back arrow on 2 and 3. Choices are
  held in `onboardingStore` and saved on Finish: enabled features, Aura start day,
  Streak tracking start, `onboarded`. `app/index.tsx` sends a new or reset app there.
- Notifications: pure `notificationPlan.ts` builds the 7 day window (max 60, soonest
  first), skips done or dismissed tasks and passed moments, applies quiet hours
  (spanning midnight too), and covers workout, streak, review and backup texts.
  `rebuildNotifications` replaces only reminders whose id starts with `lw:`; the focus
  end notification is separate. Calls are queued, and reset cancels through the same queue.
- The window is rebuilt on start, on foreground, after midnight, when the offset
  changes, and after any data or settings change (`useNotificationWindow`, 500 ms
  settle). Without permission nothing is scheduled and nothing is asked.
- Tapping a reminder opens Routine, the review sheet, Workout, Streak or Data
  (`useNotificationTaps`, also from a cold start).
- Import and Reset rebuild or clear reminders through the same hook and queue.
- Accessibility: new `primaryText` token (`#2A63C7` light, `#79A6F0` dark) used for
  all blue text, which fixes the contrast items below. Labels, roles and the 130 percent
  text cap were already on every control and were left as they were.
- README: reminders section (what the person must allow) and the manual test checklist
  for section 11.

## After phase 6: changes from first phone use

- Time picker: `TimeField` opens `TimePickerDialog` (hour grid, then minute grid, AM/PM
  switch in 12 hour mode) instead of the system dialog. The datetimepicker package is gone.
- Entrance animation (`Rise`) now replays each time a screen comes into view, because tab
  screens stay mounted and the old effect ran once. A card that only moves in a list does
  not replay.
- Screenshots are blocked while "Hide app content in recent apps" is on (the default).
  Turn it off in Settings, Security.

- Tab bar redesigned after a reference animation: a white bar with a round notch and a
  floating + button in the middle. Order: Routine, Workout, +, Insights, Streak. Insights is
  now a tab (moved to `app/(tabs)/insights.tsx`, always shown); the Insights icon left the
  top bar. A chosen icon fills with a halo, pops and throws six dots; reduce motion turns
  the effects off. + opens the new task sheet from any tab (`addTaskRequested` in the UI
  store; Routine reads it). With Routine off there is no + and no notch. The old square add
  button and `Screen`'s `floating` prop are gone. `tabBarClearance` grew for the button.
- Not checked on a device: the notch curve and shadow on Android, the spark and pop motion.

## Verified (phase 6)

- Typecheck passes. New tests: `notificationPlan` (21) and the day clock (4).
- `expo prebuild` generates a manifest with `allowBackup=false`; the
  `expo-notifications` library manifest adds `RECEIVE_BOOT_COMPLETED`,
  `POST_NOTIFICATIONS` and the boot receiver.
- Not done: a cloud APK build or a device run. Delivery of reminders, reboot
  survival, the permission question, quiet hours in real time and the review tap need
  a phone.

## Decisions (phase 6)

- Reminder channels are routine, workout, streak (and focus). Review and backup use the
  routine channel.
- Task reminders read "Routine" with the task title; other reminders use the texts
  from the brief.
- Review needs Routine on; Workout and Streak reminders need their own feature on.
  The backup reminder does not depend on a feature.
- A window that runs out (app not opened for 7 days) is not refilled in the background.
- "Not now" in onboarding keeps the reminder switches as they are; no notification is
  scheduled until permission is given.
- The PIN switch in onboarding turns off through the PIN sheet, so the PIN is checked.
- "Skip for now" shows only while no lock is on; it finishes like Finish.

## Open items

- The Dialog modal can appear above the lock overlay.
- The PIN is a single salted SHA-256, not a slow KDF.
- The manifest still requests `INTERNET`, which Expo adds by default. The app makes
  no network calls. Removing the permission would enforce that; test on a device first.
- Phone-to-phone transfer on Android 12+ is not blocked by `allowBackup=false`.
  A small config plugin with data extraction rules could exclude it.
- `app.json` has no EAS project ID until the owner adds it (see README).
- `SCHEDULE_EXACT_ALARM` and `USE_EXACT_ALARM` are declared; revisit before any
  Play Store release.
- Secondary text on the blue tint is about 4.4:1 (`#5E6C8B` on `#E3ECFC`).

## Renamed to Life Line

The app was renamed from LifeWay to **Life Line** (tagline: *Build discipline & Aura*).
Package id is now `com.zyntax.lifeline`, the link scheme is `lifeline`, the database
file is `lifeline.db`. The package id is a new app to Android, so it installs beside
the old build and starts empty. Move data with Settings > Data: back up in the old
app, restore in the new one (the backup file has no app name, so it restores as is).
Check the package id is free on the Play Store before the first release; it cannot
be changed after that.

## Next phase

None. All six phases are done. Next is a cloud APK build and a run on a phone with
the checklist in the README.

## Redesign (branch `redesign`, December 2026)

Visual and motion redesign only; domain logic, data and privacy behaviour are unchanged.

- Idea: one continuous line. Tasks are threaded on a rail, consecutive good days are
  joined in the calendars, charts draw themselves and onboarding writes the logo.
- Tab screens share `Canopy`; the tab bar is a labelled floating dock with a sliding pill.
- Motion primitives: `Press`, `RollingNumber`, `Ring`, `Rise`. All respect reduce motion.
- Display face: Bricolage Grotesque; text stays Inter.
- Still to check on a real phone: motion feel, status bar over the canopy, screen
  transitions, bottom sheets and dialogs.
