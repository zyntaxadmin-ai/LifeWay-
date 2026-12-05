import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { getDatabase } from '@/db/client';
import { insertTask } from '@/db/repositories/tasksRepository';
import {
  addTemplateItem,
  createTemplate,
  deleteTemplate,
  deleteTemplateItem,
  listTemplateItems,
  listTemplates,
  renameTemplate,
  updateTemplateItem,
  type TemplateItemFields,
} from '@/db/repositories/templatesRepository';
import { formatTime, type DateString } from '@/domain/dates';
import { templateItemsToAdd, type DayItem } from '@/domain/recurrence';
import { emptyDraft, isDraftValid, taskFromDraft, type TaskDraft } from '@/domain/taskDraft';
import type { Template, TemplateItem } from '@/domain/types';
import { mutate } from '@/store/mutate';
import { useSettingsStore } from '@/store/settingsStore';
import { useUiStore } from '@/store/uiStore';
import { Button, Dialog, Icon, ListRow, SheetContainer, Text, TextField } from '@/ui/components';
import { gap, spacing } from '@/ui/theme';
import { newId } from '@/utils/id';

import { TaskForm } from './TaskForm';

const NAME_MAX = 40;

type SheetView =
  | { name: 'list' }
  | { name: 'saveDay' }
  | { name: 'preview'; id: string }
  | { name: 'edit'; id: string }
  | { name: 'item'; id: string; item: TemplateItem | null };

type Entry = Template & { items: TemplateItem[] };

type TemplatesSheetProps = {
  visible: boolean;
  date: DateString;
  dayItems: readonly DayItem[];
  onClose: () => void;
};

function useTemplates(visible: boolean): Entry[] | null {
  const version = useUiStore((state) => state.dataVersion);
  const [templates, setTemplates] = useState<Entry[] | null>(null);
  useEffect(() => {
    if (!visible) return;
    let current = true;
    const load = async () => {
      const db = await getDatabase();
      const list = await listTemplates(db);
      const entries = await Promise.all(
        list.map(async (template) => ({
          ...template,
          items: await listTemplateItems(db, template.id),
        })),
      );
      if (current) setTemplates(entries);
    };
    load().catch(() => {
      if (current) useUiStore.getState().showNotice('Templates could not be read.');
    });
    return () => {
      current = false;
    };
  }, [visible, version]);
  return templates;
}

const itemDraft = (item: TemplateItem | null, date: DateString): TaskDraft => ({
  ...emptyDraft(item?.time ?? '08:00', date),
  title: item?.title ?? '',
  note: item?.note ?? '',
  priority: item?.priority ?? 'normal',
});

const itemFields = (draft: TaskDraft): TemplateItemFields => ({
  title: draft.title.trim(),
  time: draft.time,
  note: draft.note.trim() || null,
  priority: draft.priority,
});

export function TemplatesSheet({ visible, date, dayItems, onClose }: TemplatesSheetProps) {
  const timeFormat = useSettingsStore((state) => state.settings.time_format);
  const templates = useTemplates(visible);
  const [view, setView] = useState<SheetView>({ name: 'list' });
  const [name, setName] = useState('');
  const [draft, setDraft] = useState(() => itemDraft(null, date));
  const [confirming, setConfirming] = useState<'template' | 'item' | null>(null);
  const busy = useRef(false);

  useEffect(() => {
    if (visible) setView({ name: 'list' });
  }, [visible]);

  const template = 'id' in view ? templates?.find((entry) => entry.id === view.id) : undefined;

  const once = async (change: () => Promise<boolean>, after: () => void) => {
    if (busy.current) return;
    busy.current = true;
    const saved = await change();
    busy.current = false;
    if (saved) after();
  };

  const openEdit = (entry: Entry) => {
    setName(entry.name);
    setView({ name: 'edit', id: entry.id });
  };

  const openItem = (id: string, item: TemplateItem | null) => {
    setDraft(itemDraft(item, date));
    setView({ name: 'item', id, item });
  };

  const apply = (entry: Entry) =>
    once(
      () =>
        mutate(async (db) => {
          const now = Date.now();
          await db.withTransactionAsync(async () => {
            for (const [index, item] of templateItemsToAdd(entry.items, dayItems).entries()) {
              const itemAsDraft = itemDraft(item, date);
              // Increasing creation times keep the template's order.
              await insertTask(db, taskFromDraft(itemAsDraft, date, newId(), now + index));
            }
          });
        }),
      onClose,
    );

  const saveDay = () =>
    once(
      () =>
        mutate((db) =>
          createTemplate(
            db,
            name.trim(),
            dayItems.map(({ task }) => ({
              title: task.title,
              time: task.time,
              note: task.note,
              priority: task.priority,
            })),
            newId,
          ),
        ),
      () => setView({ name: 'list' }),
    );

  const finishEdit = (entry: Entry) =>
    once(
      () =>
        name.trim() === entry.name
          ? Promise.resolve(true)
          : mutate((db) => renameTemplate(db, entry.id, name.trim())),
      () => setView({ name: 'preview', id: entry.id }),
    );

  const saveItem = (id: string, item: TemplateItem | null) =>
    once(
      () =>
        mutate((db) =>
          item
            ? updateTemplateItem(db, item.id, itemFields(draft))
            : addTemplateItem(db, newId(), id, itemFields(draft)),
        ),
      () => setView({ name: 'edit', id }),
    );

  const confirmDelete = () => {
    const kind = confirming;
    setConfirming(null);
    if (kind === 'template' && template) {
      void once(
        () => mutate((db) => deleteTemplate(db, template.id)),
        () => setView({ name: 'list' }),
      );
    } else if (kind === 'item' && view.name === 'item' && view.item) {
      const { id, item } = view;
      void once(
        () => mutate((db) => deleteTemplateItem(db, item.id)),
        () => setView({ name: 'edit', id }),
      );
    }
  };

  const back =
    view.name === 'list'
      ? undefined
      : view.name === 'item'
        ? () => setView({ name: 'edit', id: view.id })
        : view.name === 'edit'
          ? () => setView({ name: 'preview', id: view.id })
          : () => setView({ name: 'list' });

  const titles: Record<SheetView['name'], string> = {
    list: 'Templates',
    saveDay: 'Save this day as a template',
    preview: template?.name ?? 'Template',
    edit: 'Edit template',
    item: view.name === 'item' && view.item ? 'Edit item' : 'Add item',
  };

  const itemRow = (item: TemplateItem, onPress?: () => void) => (
    <ListRow
      key={item.id}
      boxed
      title={item.title}
      subtitle={item.priority === 'important' ? 'Important' : undefined}
      right={<Text variant="caption">{formatTime(item.time, timeFormat)}</Text>}
      onPress={onPress}
      accessibilityLabel={onPress ? `Edit ${item.title}` : undefined}
    />
  );

  const toAdd = template ? templateItemsToAdd(template.items, dayItems).length : 0;

  // The sheet's Save pill, in the views that write something typed.
  const action =
    view.name === 'saveDay'
      ? { label: 'Save', onPress: () => void saveDay(), disabled: !name.trim() }
      : view.name === 'edit' && template
        ? { label: 'Save', onPress: () => void finishEdit(template), disabled: !name.trim() }
        : view.name === 'item'
          ? {
              label: 'Save',
              onPress: () => void saveItem(view.id, view.item),
              disabled: !isDraftValid(draft),
            }
          : undefined;

  return (
    <>
      <SheetContainer
        visible={visible}
        onClose={onClose}
        onBack={back}
        title={titles[view.name]}
        action={action}
      >
        {view.name === 'list' && templates ? (
          <>
            {templates.length === 0 ? <Text color="textSecondary">No templates yet.</Text> : null}
            <View style={styles.rows}>
              {templates.map((entry) => (
                <ListRow
                  key={entry.id}
                  boxed
                  title={entry.name}
                  subtitle={entry.items.length === 1 ? '1 item' : `${entry.items.length} items`}
                  right={<Icon name="chevronRight" size={20} color="textCaption" />}
                  onPress={() => setView({ name: 'preview', id: entry.id })}
                />
              ))}
            </View>
            <Button
              variant="text"
              label="Save this day as a template"
              disabled={dayItems.length === 0}
              onPress={() => {
                setName('');
                setView({ name: 'saveDay' });
              }}
            />
          </>
        ) : null}

        {view.name === 'saveDay' ? (
          <TextField inSheet label="Name" value={name} maxLength={NAME_MAX} onChangeText={setName} />
        ) : null}

        {view.name === 'preview' && template ? (
          <>
            {template.items.length === 0 ? (
              <Text color="textSecondary">This template has no items.</Text>
            ) : (
              <View style={styles.rows}>{template.items.map((item) => itemRow(item))}</View>
            )}
            {template.items.length > 0 && toAdd === 0 ? (
              <Text variant="caption">Everything here is already on this day.</Text>
            ) : null}
            <View style={styles.actions}>
              <Button
                label="Apply to this day"
                disabled={toAdd === 0}
                onPress={() => void apply(template)}
              />
              <Button variant="outline" label="Edit" onPress={() => openEdit(template)} />
            </View>
          </>
        ) : null}

        {view.name === 'edit' && template ? (
          <>
            <TextField inSheet label="Name" value={name} maxLength={NAME_MAX} onChangeText={setName} />
            <View style={styles.rows}>
              {template.items.map((item) => itemRow(item, () => openItem(template.id, item)))}
            </View>
            <View style={styles.actions}>
              <Button label="Add item" onPress={() => openItem(template.id, null)} />
              <Button variant="quiet" label="Delete template" onPress={() => setConfirming('template')} />
            </View>
          </>
        ) : null}

        {view.name === 'item' ? (
          <>
            <TaskForm draft={draft} onChange={setDraft} />
            {view.item ? (
              <Button variant="quiet" label="Delete item" onPress={() => setConfirming('item')} />
            ) : null}
          </>
        ) : null}
      </SheetContainer>
      <Dialog
        visible={confirming !== null}
        onClose={() => setConfirming(null)}
        title={confirming === 'item' ? 'Delete this item?' : 'Delete this template?'}
        message={confirming === 'item' ? undefined : 'Tasks already made from it stay.'}
        actions={[
          { label: 'Delete', quiet: true, onPress: confirmDelete },
          { label: 'Cancel', onPress: () => setConfirming(null) },
        ]}
      />
    </>
  );
}

const styles = StyleSheet.create({
  rows: { gap: spacing.sm },
  actions: { flexDirection: 'row', flexWrap: 'wrap', columnGap: gap.card },
});
