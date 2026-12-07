import { SCHEMA_V1, SCHEMA_V2 } from './schema';
import { SEED_V1 } from './seed';
import type { Database } from './types';

export type Migration = { version: number; sql: string };

export const MIGRATIONS: readonly Migration[] = [
  { version: 1, sql: SCHEMA_V1 + SEED_V1 },
  { version: 2, sql: SCHEMA_V2 },
];

export const SCHEMA_VERSION = MIGRATIONS[MIGRATIONS.length - 1]?.version ?? 0;

export async function readSchemaVersion(db: Database): Promise<number> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version', []);
  return row?.user_version ?? 0;
}

/**
 * Applies every migration newer than the stored version, each in its own
 * transaction. A failed migration leaves the database at the version before it.
 */
export async function runMigrations(
  db: Database,
  migrations: readonly Migration[] = MIGRATIONS,
): Promise<void> {
  const current = await readSchemaVersion(db);
  const latest = migrations[migrations.length - 1]?.version ?? 0;
  if (current > latest) {
    throw new Error('This data was saved by a newer version of Life Line.');
  }
  for (const migration of migrations) {
    if (migration.version <= current) continue;
    await db.withTransactionAsync(async () => {
      await db.execAsync(migration.sql);
      await db.execAsync(`PRAGMA user_version = ${Math.trunc(migration.version)}`);
    });
  }
}
