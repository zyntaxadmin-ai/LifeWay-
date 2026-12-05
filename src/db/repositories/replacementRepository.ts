import type { ReplacementAction } from '@/domain/types';

import type { Database } from '../types';

export async function listReplacementActions(db: Database): Promise<ReplacementAction[]> {
  const rows = await db.getAllAsync<{ id: string; text: string; sort_order: number }>(
    'SELECT * FROM replacement_actions ORDER BY sort_order, text',
    [],
  );
  return rows.map((row) => ({ id: row.id, text: row.text, sortOrder: row.sort_order }));
}

/** Adds an action at the end of the list. */
export async function addReplacementAction(db: Database, id: string, text: string): Promise<void> {
  await db.runAsync(
    `INSERT INTO replacement_actions (id, text, sort_order)
     VALUES (?, ?, (SELECT COALESCE(MAX(sort_order) + 1, 0) FROM replacement_actions))`,
    [id, text],
  );
}

export async function renameReplacementAction(
  db: Database,
  id: string,
  text: string,
): Promise<void> {
  await db.runAsync('UPDATE replacement_actions SET text = ? WHERE id = ?', [text, id]);
}

export async function deleteReplacementAction(db: Database, id: string): Promise<void> {
  await db.runAsync('DELETE FROM replacement_actions WHERE id = ?', [id]);
}

export async function reorderReplacementActions(
  db: Database,
  ids: readonly string[],
): Promise<void> {
  await db.withTransactionAsync(async () => {
    for (const [index, id] of ids.entries()) {
      await db.runAsync('UPDATE replacement_actions SET sort_order = ? WHERE id = ?', [index, id]);
    }
  });
}
