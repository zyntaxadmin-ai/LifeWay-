import type { ReplacementAction } from '@/domain/types';

import type { Database } from '../types';

export async function listReplacementActions(db: Database): Promise<ReplacementAction[]> {
  const rows = await db.getAllAsync<{ id: string; text: string; sort_order: number }>(
    'SELECT * FROM replacement_actions ORDER BY sort_order, text',
    [],
  );
  return rows.map((row) => ({ id: row.id, text: row.text, sortOrder: row.sort_order }));
}
