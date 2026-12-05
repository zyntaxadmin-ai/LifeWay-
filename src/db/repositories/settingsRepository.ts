import { parseSettings, serializeSetting, type SettingKey, type Settings } from '@/domain/settings';
import { parseRepeatChoice, type RepeatChoice } from '@/domain/taskDraft';

import type { Database } from '../types';

export async function readSettings(db: Database): Promise<Settings> {
  const rows = await db.getAllAsync<{ key: string; value: string | null }>(
    'SELECT key, value FROM settings',
    [],
  );
  return parseSettings(rows);
}

export async function writeSetting<K extends SettingKey>(
  db: Database,
  key: K,
  value: Settings[K],
): Promise<void> {
  await db.runAsync(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value',
    [key, serializeSetting<K>(value)],
  );
}

// Remembered by the add task sheet. Like the running timer it is not a user
// setting, so readSettings ignores the key.
const LAST_REPEAT_KEY = 'last_repeat';

export async function readLastRepeat(db: Database): Promise<RepeatChoice | null> {
  const row = await db.getFirstAsync<{ value: string | null }>(
    'SELECT value FROM settings WHERE key = ?',
    [LAST_REPEAT_KEY],
  );
  return parseRepeatChoice(row?.value ?? null);
}

export async function writeLastRepeat(db: Database, choice: RepeatChoice): Promise<void> {
  const { repeatType, weekdaysMask } = choice;
  await db.runAsync(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value',
    [LAST_REPEAT_KEY, JSON.stringify({ repeatType, weekdaysMask })],
  );
}
