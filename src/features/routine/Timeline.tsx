import { StyleSheet, View } from 'react-native';

import { formatHour, type TimeFormat } from '@/domain/dates';
import type { HourGroup } from '@/domain/recurrence';
import type { Task } from '@/domain/types';
import { Text } from '@/ui/components';
import { spacing } from '@/ui/theme';

import { TaskRow } from './TaskRow';

type TimelineProps = {
  groups: readonly HourGroup[];
  timeFormat: TimeFormat;
  onToggle: (task: Task, done: boolean) => void;
  onOpen: (task: Task) => void;
};

export function Timeline({ groups, ...row }: TimelineProps) {
  return (
    <View>
      {groups.map((group) => (
        <View key={group.hour} style={styles.group}>
          <Text variant="caption" accessibilityRole="header">
            {formatHour(group.hour, row.timeFormat)}
          </Text>
          <View>
            {group.items.map((item) => (
              <TaskRow key={item.task.id} task={item.task} done={item.done} {...row} />
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { paddingTop: spacing.sm },
});
