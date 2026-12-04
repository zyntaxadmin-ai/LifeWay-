/**
 * @jest-environment node
 */
import { readSettings, writeSetting } from '../repositories/settingsRepository';
import { listQuitLogs } from '../repositories/quitRepository';
import { listReplacementActions } from '../repositories/replacementRepository';
import { listTemplateItems, listTemplates } from '../repositories/templatesRepository';
import { MIGRATIONS, readSchemaVersion, runMigrations, SCHEMA_VERSION } from '../migrations';
import { createTestDatabase } from '../testing/nodeDatabase';

describe('migrations', () => {
  it('creates the schema and seeds starting content once', async () => {
    const db = createTestDatabase();
    await runMigrations(db);
    await runMigrations(db);

    expect(await readSchemaVersion(db)).toBe(SCHEMA_VERSION);
    const templates = await listTemplates(db);
    expect(templates.map((template) => template.name)).toEqual(['Morning', 'Study', 'Night']);
    for (const template of templates) {
      expect(await listTemplateItems(db, template.id)).toHaveLength(3);
    }
    const actions = await listReplacementActions(db);
    expect(actions.map((action) => action.text)).toEqual([
      'Walk',
      'Pushups',
      'Cold water',
      'Call someone',
    ]);
    expect(await listQuitLogs(db)).toEqual([]);
  });

  it('indexes every date column', async () => {
    const db = createTestDatabase();
    await runMigrations(db);
    const tables = await db.getAllAsync<{ name: string }>(
      "SELECT name FROM sqlite_master WHERE type = 'table'",
      [],
    );
    const missing: string[] = [];
    for (const { name } of tables) {
      const columns = await db.getAllAsync<{ name: string }>(`PRAGMA table_info(${name})`, []);
      const indexes = await db.getAllAsync<{ name: string }>(`PRAGMA index_list(${name})`, []);
      const leading = new Set<string>();
      for (const index of indexes) {
        const first = await db.getFirstAsync<{ name: string }>(`PRAGMA index_info(${index.name})`, []);
        if (first) leading.add(first.name);
      }
      // A composite primary key also needs its own index on the date.
      for (const column of columns) {
        if (/(^|_)date$/.test(column.name) && column.name !== 'last_seen_date') {
          if (!leading.has(column.name)) missing.push(`${name}.${column.name}`);
        }
      }
    }
    expect(missing).toEqual([]);
  });

  it('rolls back a failed migration', async () => {
    const db = createTestDatabase();
    await runMigrations(db);
    const broken = [
      ...MIGRATIONS,
      { version: SCHEMA_VERSION + 1, sql: 'CREATE TABLE extra (id TEXT); NOT SQL;' },
    ];
    await expect(runMigrations(db, broken)).rejects.toThrow();
    expect(await readSchemaVersion(db)).toBe(SCHEMA_VERSION);
    const extra = await db.getFirstAsync("SELECT name FROM sqlite_master WHERE name = 'extra'", []);
    expect(extra).toBeNull();
  });

  it('refuses data from a newer version', async () => {
    const db = createTestDatabase();
    await db.execAsync(`PRAGMA user_version = ${SCHEMA_VERSION + 1}`);
    await expect(runMigrations(db)).rejects.toThrow('newer version');
  });

  it('saves and replaces settings', async () => {
    const db = createTestDatabase();
    await runMigrations(db);
    await writeSetting(db, 'theme', 'dark');
    await writeSetting(db, 'theme', 'light');
    await writeSetting(db, 'last_backup_at', null);
    const settings = await readSettings(db);
    expect(settings.theme).toBe('light');
    expect(settings.last_backup_at).toBeNull();
  });
});
