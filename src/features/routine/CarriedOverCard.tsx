import { StyleSheet, View } from 'react-native';

import type { Task } from '@/domain/types';
import { Button, Card, Divider, Text } from '@/ui/components';
import { spacing } from '@/ui/theme';

type CarriedOverCardProps = {
  tasks: readonly Task[];
  onMove: (task: Task) => void;
  onDismiss: (task: Task) => void;
};

export function CarriedOverCard({ tasks, onMove, onDismiss }: CarriedOverCardProps) {
  return (
    <Card style={styles.card}>
      <Text variant="sectionHeading" accessibilityRole="header">
        Carried over
      </Text>
      {tasks.map((task, index) => (
        <View key={task.id}>
          {index > 0 ? <Divider /> : null}
          <View style={styles.item}>
            <Text>{task.title}</Text>
            <View style={styles.actions}>
              <Button
                variant="text"
                label="Move to today"
                accessibilityLabel={`Move ${task.title} to today`}
                onPress={() => onMove(task)}
              />
              <Button
                variant="quiet"
                label="Dismiss"
                accessibilityLabel={`Dismiss ${task.title}`}
                onPress={() => onDismiss(task)}
              />
            </View>
          </View>
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm, paddingBottom: spacing.sm },
  item: { paddingTop: spacing.sm },
  actions: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.lg },
});
