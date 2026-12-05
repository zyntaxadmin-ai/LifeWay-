import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  addReplacementAction,
  deleteReplacementAction,
  renameReplacementAction,
  reorderReplacementActions,
} from '@/db/repositories/replacementRepository';
import type { ReplacementAction } from '@/domain/types';
import { ACTION_MAX, moveItem } from '@/domain/urge';
import { mutate } from '@/store/mutate';
import { Button, Dialog, IconButton, ListRow, SheetContainer, Text, TextField } from '@/ui/components';
import { gap } from '@/ui/theme';
import { newId } from '@/utils/id';

type ReplacementSheetProps = {
  visible: boolean;
  actions: readonly ReplacementAction[];
  onClose: () => void;
};

/** null shows the list; an id of null is a new item. */
type Editing = { id: string | null } | null;

/** Adds, renames, reorders and deletes the replacement actions. */
export function ReplacementSheet({ visible, actions, onClose }: ReplacementSheetProps) {
  const [editing, setEditing] = useState<Editing>(null);
  const [text, setText] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (visible) setEditing(null);
  }, [visible]);

  const edit = (id: string | null, value: string) => {
    setText(value);
    setEditing({ id });
  };

  const save = async () => {
    const value = text.trim();
    if (!editing || !value) return;
    const saved = await mutate((db) =>
      editing.id === null
        ? addReplacementAction(db, newId(), value)
        : renameReplacementAction(db, editing.id, value),
    );
    if (saved) setEditing(null);
  };

  const remove = async (id: string) => {
    setDeleting(false);
    if (await mutate((db) => deleteReplacementAction(db, id))) setEditing(null);
  };

  const move = (id: string, direction: -1 | 1) =>
    void mutate((db) =>
      reorderReplacementActions(
        db,
        moveItem(
          actions.map((action) => action.id),
          id,
          direction,
        ),
      ),
    );

  const editingId = editing?.id ?? null;

  return (
    <>
      <SheetContainer
        visible={visible}
        onClose={onClose}
        title={editing ? (editingId ? 'Rename item' : 'Add item') : 'Edit list'}
        action={
          editing ? { label: 'Save', onPress: () => void save(), disabled: !text.trim() } : undefined
        }
        onBack={editing ? () => setEditing(null) : undefined}
      >
        {editing ? (
          <>
            <TextField
              inSheet
              labelInside
              label="Action"
              value={text}
              onChangeText={setText}
              maxLength={ACTION_MAX}
            />
            {editingId ? (
              <Button variant="quiet" label="Delete" onPress={() => setDeleting(true)} />
            ) : null}
          </>
        ) : (
          <>
            {actions.length === 0 ? <Text variant="secondary">The list is empty.</Text> : null}
            {actions.map((action, index) => (
              <View key={action.id} style={styles.row}>
                <View style={styles.item}>
                  <ListRow
                    boxed
                    title={action.text}
                    accessibilityLabel={`Rename ${action.text}`}
                    onPress={() => edit(action.id, action.text)}
                  />
                </View>
                <IconButton
                  icon="chevronUp"
                  accessibilityLabel={`Move ${action.text} up`}
                  disabled={index === 0}
                  onPress={() => move(action.id, -1)}
                />
                <IconButton
                  icon="chevronDown"
                  accessibilityLabel={`Move ${action.text} down`}
                  disabled={index === actions.length - 1}
                  onPress={() => move(action.id, 1)}
                />
              </View>
            ))}
            <Button label="Add item" onPress={() => edit(null, '')} />
          </>
        )}
      </SheetContainer>
      <Dialog
        visible={deleting}
        title="Delete this item?"
        onClose={() => setDeleting(false)}
        actions={[
          { label: 'Cancel', onPress: () => setDeleting(false) },
          {
            label: 'Delete',
            quiet: true,
            onPress: () => {
              if (editingId) void remove(editingId);
            },
          },
        ]}
      />
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', columnGap: gap.tight },
  item: { flex: 1 },
});
