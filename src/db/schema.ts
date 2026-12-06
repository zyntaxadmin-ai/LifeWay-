/**
 * Version 1 of the schema. Once released, never edit these statements:
 * add a new migration instead.
 *
 * "trigger" is an SQL keyword, so that column is always quoted.
 */
export const SCHEMA_V1 = `
CREATE TABLE settings (
  key TEXT PRIMARY KEY NOT NULL,
  value TEXT
);

CREATE TABLE tasks (
  id TEXT PRIMARY KEY NOT NULL,
  title TEXT NOT NULL,
  note TEXT,
  time TEXT NOT NULL,
  repeat_type TEXT NOT NULL CHECK (repeat_type IN ('once', 'daily', 'weekdays')),
  weekdays_mask INTEGER NOT NULL DEFAULT 0,
  one_time_date TEXT,
  start_date TEXT NOT NULL,
  end_date TEXT,
  reminder INTEGER NOT NULL DEFAULT 0,
  priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('normal', 'important')),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX idx_tasks_one_time_date ON tasks (one_time_date);
CREATE INDEX idx_tasks_start_date ON tasks (start_date);
CREATE INDEX idx_tasks_end_date ON tasks (end_date);

CREATE TABLE task_occurrences (
  task_id TEXT NOT NULL REFERENCES tasks (id) ON DELETE CASCADE,
  date TEXT NOT NULL,
  state TEXT NOT NULL CHECK (state IN ('done', 'dismissed')),
  completed_at INTEGER,
  PRIMARY KEY (task_id, date)
);
CREATE INDEX idx_task_occurrences_date ON task_occurrences (date);

CREATE TABLE templates (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  sort_order INTEGER NOT NULL
);

CREATE TABLE template_items (
  id TEXT PRIMARY KEY NOT NULL,
  template_id TEXT NOT NULL REFERENCES templates (id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  time TEXT NOT NULL,
  note TEXT,
  priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('normal', 'important')),
  sort_order INTEGER NOT NULL
);
CREATE INDEX idx_template_items_template ON template_items (template_id);

CREATE TABLE day_reviews (
  date TEXT PRIMARY KEY NOT NULL,
  note_well TEXT NOT NULL DEFAULT '',
  note_fix TEXT NOT NULL DEFAULT '',
  tasks_done INTEGER NOT NULL,
  tasks_total INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE focus_sessions (
  id TEXT PRIMARY KEY NOT NULL,
  task_id TEXT REFERENCES tasks (id) ON DELETE SET NULL,
  date TEXT NOT NULL,
  planned_seconds INTEGER NOT NULL,
  actual_seconds INTEGER NOT NULL,
  completed INTEGER NOT NULL,
  started_at INTEGER NOT NULL
);
CREATE INDEX idx_focus_sessions_date ON focus_sessions (date);

CREATE TABLE workout_logs (
  date TEXT PRIMARY KEY NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('done', 'rest')),
  type TEXT CHECK (type IN ('gym', 'run', 'home', 'sports')),
  duration_min INTEGER,
  note TEXT,
  created_at INTEGER NOT NULL
);

CREATE TABLE quit_habit (
  id INTEGER PRIMARY KEY NOT NULL CHECK (id = 1),
  name TEXT,
  display_name TEXT,
  name_hidden INTEGER NOT NULL DEFAULT 0,
  tracking_start_date TEXT NOT NULL
);
CREATE INDEX idx_quit_habit_tracking_start_date ON quit_habit (tracking_start_date);

CREATE TABLE quit_logs (
  date TEXT PRIMARY KEY NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('clean', 'slip')),
  time_of_day TEXT CHECK (time_of_day IN ('morning', 'afternoon', 'evening', 'late_night')),
  mood TEXT,
  "trigger" TEXT,
  place TEXT,
  note TEXT,
  created_at INTEGER NOT NULL
);

CREATE TABLE replacement_actions (
  id TEXT PRIMARY KEY NOT NULL,
  text TEXT NOT NULL,
  sort_order INTEGER NOT NULL
);
`;

/**
 * Version 2 adds the Aura ledger. Rows are written by the settlement service,
 * so the unique key on (date, source, ref) makes settling the same day twice safe.
 */
export const SCHEMA_V2 = `
CREATE TABLE point_events (
  id TEXT PRIMARY KEY NOT NULL,
  date TEXT NOT NULL,
  source TEXT NOT NULL CHECK (source IN ('task', 'task_missed', 'workout', 'workout_missed', 'clean', 'slip')),
  ref TEXT NOT NULL DEFAULT '',
  delta INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE UNIQUE INDEX uq_point_events_key ON point_events (date, source, ref);
`;
