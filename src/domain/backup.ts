export const BACKUP_VERSION = 1;

type ColumnType = 'text' | 'int';
type Column = { name: string; type: ColumnType; nullable?: boolean };

/** A table in the backup. `since` is the schema version that introduced it. */
export type TableSpec = { name: string; since: number; columns: readonly Column[] };

const text = (name: string, nullable = false): Column => ({ name, type: 'text', nullable });
const int = (name: string, nullable = false): Column => ({ name, type: 'int', nullable });

/** Parents come before the tables that point at them, so rows can be inserted in this order. */
export const TABLES: readonly TableSpec[] = [
  {
    name: 'tasks',
    since: 1,
    columns: [
      text('id'), text('title'), text('note', true), text('time'), text('repeat_type'),
      int('weekdays_mask'), text('one_time_date', true), text('start_date'), text('end_date', true),
      int('reminder'), text('priority'), int('created_at'), int('updated_at'),
    ],
  },
  {
    name: 'task_occurrences',
    since: 1,
    columns: [text('task_id'), text('date'), text('state'), int('completed_at', true)],
  },
  { name: 'templates', since: 1, columns: [text('id'), text('name'), int('sort_order')] },
  {
    name: 'template_items',
    since: 1,
    columns: [
      text('id'), text('template_id'), text('title'), text('time'), text('note', true),
      text('priority'), int('sort_order'),
    ],
  },
  {
    name: 'day_reviews',
    since: 1,
    columns: [
      text('date'), text('note_well'), text('note_fix'), int('tasks_done'), int('tasks_total'),
      int('created_at'),
    ],
  },
  {
    name: 'focus_sessions',
    since: 1,
    columns: [
      text('id'), text('task_id', true), text('date'), int('planned_seconds'),
      int('actual_seconds'), int('completed'), int('started_at'),
    ],
  },
  {
    name: 'workout_logs',
    since: 1,
    columns: [
      text('date'), text('status'), text('type', true), int('duration_min', true),
      text('note', true), int('created_at'),
    ],
  },
  {
    name: 'quit_habit',
    since: 1,
    columns: [
      int('id'), text('name', true), text('display_name', true), int('name_hidden'),
      text('tracking_start_date'),
    ],
  },
  {
    name: 'quit_logs',
    since: 1,
    columns: [
      text('date'), text('status'), text('time_of_day', true), text('mood', true),
      text('trigger', true), text('place', true), text('note', true), int('created_at'),
    ],
  },
  {
    name: 'replacement_actions',
    since: 1,
    columns: [text('id'), text('text'), int('sort_order')],
  },
  {
    name: 'point_events',
    since: 2,
    columns: [text('id'), text('date'), text('source'), text('ref'), int('delta'), int('created_at')],
  },
];

/**
 * Settings that belong to this phone only. They are never exported, and an
 * import leaves them as they are. This is where the lock settings are kept out
 * of a backup file. The PIN itself is not in the database at all.
 */
export const LOCAL_ONLY_SETTINGS: readonly string[] = [
  'onboarded',
  'lock_enabled',
  'biometric_enabled',
  'streak_lock_enabled',
  'hide_in_recents',
  'last_backup_at',
  'last_seen_date',
  'active_focus',
  'active_urge',
  'aura_rank_seen',
];

export const isLocalOnly = (key: string): boolean => LOCAL_ONLY_SETTINGS.includes(key);

export type Row = Record<string, string | number | null>;
export type SettingRow = { key: string; value: string | null };

export type BackupFile = {
  version: number;
  schemaVersion: number;
  appVersion: string;
  exportedAt: number;
  settings: SettingRow[];
} & { [table: string]: unknown };

export type ParsedBackup = {
  schemaVersion: number;
  exportedAt: number;
  tables: Record<string, Row[]>;
  settings: SettingRow[];
};

export type ParseResult = { ok: true; backup: ParsedBackup } | { ok: false; message: string };

const NOT_BACKUP = 'This is not a Life Line backup file.';
const DAMAGED = 'This backup file is damaged. Nothing was changed.';
const NEWER = 'This backup was made by a newer version of Life Line. Update the app first.';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function readRow(source: unknown, spec: TableSpec): Row | null {
  if (!isRecord(source)) return null;
  const row: Row = {};
  for (const column of spec.columns) {
    const value = source[column.name] ?? null;
    if (value === null) {
      if (!column.nullable) return null;
      row[column.name] = null;
    } else if (column.type === 'text' && typeof value === 'string') {
      row[column.name] = value;
    } else if (column.type === 'int' && typeof value === 'number' && Number.isInteger(value)) {
      row[column.name] = value;
    } else {
      return null;
    }
  }
  return row;
}

/**
 * Checks the structure of a backup file and keeps only the columns this app
 * knows. Nothing is written here, so a damaged file cannot change any data.
 */
export function parseBackup(raw: string, currentSchemaVersion: number): ParseResult {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return { ok: false, message: NOT_BACKUP };
  }
  if (!isRecord(value) || value.version !== BACKUP_VERSION) return { ok: false, message: NOT_BACKUP };

  const { schemaVersion, exportedAt } = value;
  if (typeof schemaVersion !== 'number' || !Number.isInteger(schemaVersion) || schemaVersion < 1) {
    return { ok: false, message: DAMAGED };
  }
  if (schemaVersion > currentSchemaVersion) return { ok: false, message: NEWER };
  if (typeof exportedAt !== 'number' || !Number.isFinite(exportedAt)) {
    return { ok: false, message: DAMAGED };
  }

  const tables: Record<string, Row[]> = {};
  for (const spec of TABLES) {
    const source = value[spec.name];
    if (source === undefined && spec.since > schemaVersion) {
      tables[spec.name] = [];
      continue;
    }
    if (!Array.isArray(source)) return { ok: false, message: DAMAGED };
    const rows: Row[] = [];
    for (const item of source) {
      const row = readRow(item, spec);
      if (!row) return { ok: false, message: DAMAGED };
      rows.push(row);
    }
    tables[spec.name] = rows;
  }

  const settingsSource = value.settings;
  if (!Array.isArray(settingsSource)) return { ok: false, message: DAMAGED };
  const settings: SettingRow[] = [];
  for (const item of settingsSource) {
    if (!isRecord(item) || typeof item.key !== 'string') return { ok: false, message: DAMAGED };
    if (item.value !== null && typeof item.value !== 'string') return { ok: false, message: DAMAGED };
    if (!isLocalOnly(item.key)) settings.push({ key: item.key, value: item.value });
  }

  return { ok: true, backup: { schemaVersion, exportedAt, tables, settings } };
}

const SUMMARY: readonly { table: string; one: string; many: string }[] = [
  { table: 'tasks', one: 'task', many: 'tasks' },
  { table: 'templates', one: 'template', many: 'templates' },
  { table: 'day_reviews', one: 'day review', many: 'day reviews' },
  { table: 'focus_sessions', one: 'focus session', many: 'focus sessions' },
  { table: 'workout_logs', one: 'workout entry', many: 'workout entries' },
  { table: 'quit_logs', one: 'Streak entry', many: 'Streak entries' },
];

/** One short line for each kind of data in the file. */
export function summarize(backup: ParsedBackup): string[] {
  const lines = SUMMARY.flatMap(({ table, one, many }) => {
    const count = backup.tables[table]?.length ?? 0;
    return count === 0 ? [] : [`${count} ${count === 1 ? one : many}`];
  });
  return lines.length > 0 ? lines : ['No entries'];
}
