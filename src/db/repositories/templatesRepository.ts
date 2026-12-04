import type { Priority, Template, TemplateItem } from '@/domain/types';

import type { Database } from '../types';

export async function listTemplates(db: Database): Promise<Template[]> {
  const rows = await db.getAllAsync<{ id: string; name: string; sort_order: number }>(
    'SELECT * FROM templates ORDER BY sort_order, name',
    [],
  );
  return rows.map((row) => ({ id: row.id, name: row.name, sortOrder: row.sort_order }));
}

export async function listTemplateItems(db: Database, templateId: string): Promise<TemplateItem[]> {
  const rows = await db.getAllAsync<{
    id: string;
    template_id: string;
    title: string;
    time: string;
    note: string | null;
    priority: Priority;
    sort_order: number;
  }>('SELECT * FROM template_items WHERE template_id = ? ORDER BY sort_order, time', [templateId]);
  return rows.map((row) => ({
    id: row.id,
    templateId: row.template_id,
    title: row.title,
    time: row.time,
    note: row.note,
    priority: row.priority,
    sortOrder: row.sort_order,
  }));
}
