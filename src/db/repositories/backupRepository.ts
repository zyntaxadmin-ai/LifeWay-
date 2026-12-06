import {
  BACKUP_VERSION,
  isLocalOnly,
  TABLES,
  type BackupFile,
  type ParsedBackup,
  type Row,
  type SettingRow,
} from '@/domain/backup';

import { SEED_V1 } from '../seed';
import type { Database } from '../types';

// "trigger" is an SQL keyword, so every column name is quoted.
const quote = (name: string): string => `"${name}"`;

/** Everything a backup holds, as one object ready to be written as JSON. */
export async function readBackup(
  db: Database,
  schemaVersion: number,
  appVersion: string,
  now: number,
): Promise<BackupFile> {
  const file: BackupFile = {
    version: BACKUP_VERSION,
    schemaVersion,
    appVersion,
    exportedAt: now,
    settings: [],
  };
  for (const spec of TABLES) {
    const columns = spec.columns.map((column) => quote(column.name)).join(', ');
    file[spec.name] = await db.getAllAsync<Row>(`SELECT ${columns} FROM ${spec.name}`, []);
  }
  const settings = await db.getAllAsync<SettingRow>('SELECT key, value FROM settings ORDER BY key', []);
  file.settings = settings.filter((row) => !isLocalOnly(row.key));
  return file;
}

/** Child tables first, so no row is deleted while another still points at it. */
const DELETE_ORDER = [...TABLES].reverse();

async function clearTables(db: Database): Promise<void> {
  for (const spec of DELETE_ORDER) await db.runAsync(`DELETE FROM ${spec.name}`, []);
}

/**
 * Replaces all data with the contents of a backup, in one transaction. Any
 * error rolls everything back, so the current data is never half replaced.
 * Settings that belong to this phone only are kept.
 */
export async function replaceAllData(db: Database, backup: ParsedBackup): Promise<void> {
  await db.withTransactionAsync(async () => {
    await clearTables(db);
    for (const spec of TABLES) {
      const columns = spec.columns.map((column) => quote(column.name));
      const marks = columns.map(() => '?').join(', ');
      for (const row of backup.tables[spec.name] ?? []) {
        await db.runAsync(
          `INSERT INTO ${spec.name} (${columns.join(', ')}) VALUES (${marks})`,
          spec.columns.map((column) => row[column.name] ?? null),
        );
      }
    }
    const kept = await db.getAllAsync<SettingRow>('SELECT key, value FROM settings', []);
    await db.runAsync('DELETE FROM settings', []);
    for (const row of [...kept.filter((entry) => isLocalOnly(entry.key)), ...backup.settings]) {
      await db.runAsync('INSERT INTO settings (key, value) VALUES (?, ?)', [row.key, row.value]);
    }
  });
}

/** Back to a new install: every table empty, starting content in place, no settings. */
export async function wipeDatabase(db: Database): Promise<void> {
  await db.withTransactionAsync(async () => {
    await clearTables(db);
    await db.runAsync('DELETE FROM settings', []);
    await db.execAsync(SEED_V1);
  });
}
