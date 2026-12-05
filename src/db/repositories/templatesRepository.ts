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
  }>('SELECT * FROM template_items WHERE template_id = ? ORDER BY time, sort_order', [templateId]);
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

export type TemplateItemFields = Pick<TemplateItem, 'title' | 'time' | 'note' | 'priority'>;

async function insertItem(
  db: Database,
  id: string,
  templateId: string,
  item: TemplateItemFields,
  sortOrder: number,
): Promise<void> {
  await db.runAsync(
    `INSERT INTO template_items (id, template_id, title, time, note, priority, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [id, templateId, item.title, item.time, item.note, item.priority, sortOrder],
  );
}

/** Saves a new template after the existing ones. */
export async function createTemplate(
  db: Database,
  name: string,
  items: readonly TemplateItemFields[],
  makeId: () => string,
): Promise<void> {
  await db.withTransactionAsync(async () => {
    const templateId = makeId();
    await db.runAsync(
      `INSERT INTO templates (id, name, sort_order)
       SELECT ?, ?, COALESCE(MAX(sort_order), -1) + 1 FROM templates`,
      [templateId, name],
    );
    for (const [index, item] of items.entries()) {
      await insertItem(db, makeId(), templateId, item, index);
    }
  });
}

export async function renameTemplate(db: Database, id: string, name: string): Promise<void> {
  await db.runAsync('UPDATE templates SET name = ? WHERE id = ?', [name, id]);
}

/** Removes a template and its items. Tasks made from it are separate and stay. */
export async function deleteTemplate(db: Database, id: string): Promise<void> {
  await db.runAsync('DELETE FROM templates WHERE id = ?', [id]);
}

export async function addTemplateItem(
  db: Database,
  id: string,
  templateId: string,
  item: TemplateItemFields,
): Promise<void> {
  const row = await db.getFirstAsync<{ next: number }>(
    'SELECT COALESCE(MAX(sort_order), -1) + 1 AS next FROM template_items WHERE template_id = ?',
    [templateId],
  );
  await insertItem(db, id, templateId, item, row?.next ?? 0);
}

export async function updateTemplateItem(
  db: Database,
  id: string,
  item: TemplateItemFields,
): Promise<void> {
  await db.runAsync(
    'UPDATE template_items SET title = ?, time = ?, note = ?, priority = ? WHERE id = ?',
    [item.title, item.time, item.note, item.priority, id],
  );
}

export async function deleteTemplateItem(db: Database, id: string): Promise<void> {
  await db.runAsync('DELETE FROM template_items WHERE id = ?', [id]);
}
