import { parseSettings, serializeSetting, type SettingKey, type Settings } from '@/domain/settings';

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
