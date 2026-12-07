import * as SQLite from 'expo-sqlite';

import { runMigrations } from './migrations';
import type { Database } from './types';

export const DATABASE_NAME = 'lifeline.db';

let opening: Promise<Database> | null = null;

async function open(): Promise<Database> {
  const db = await SQLite.openDatabaseAsync(DATABASE_NAME);
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  await runMigrations(db);
  return db;
}

/** Opens and migrates the database once. A failed attempt can be retried. */
export function getDatabase(): Promise<Database> {
  opening ??= open().catch((error: unknown) => {
    opening = null;
    throw error;
  });
  return opening;
}
