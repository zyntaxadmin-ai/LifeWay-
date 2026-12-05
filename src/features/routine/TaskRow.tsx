import { memo, useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  LinearTransition,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { formatTime, type TimeFormat } from '@/domain/dates';
import type { Task } from '@/domain/types';
import { Text, TickCircle } from '@/ui/components';
import { motion, opacity, size, spacing } from '@/ui/theme';
import { useTheme } from '@/ui/useTheme';

type TaskRowProps = {
  task: Task;
  done: boolean;
  timeFormat: TimeFormat;
  onToggle: (task: Task, done: boolean) => void;
  onOpen: (task: Task) => void;
};

export const TaskRow = memo(function TaskRow({
  task,
  done,
  timeFormat,
  onToggle,
  onOpen,
}: TaskRowProps) {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const level = useSharedValue(done ? opacity.completed : 1);
  const important = task.priority === 'important';
  const time = formatTime(task.time, timeFormat);

  useEffect(() => {
    level.value = withTiming(done ? opacity.completed : 1, { duration: motion.check });
  }, [done, level]);

  const faded = useAnimatedStyle(() => ({ opacity: level.value }));

  return (
    // Completed rows slide to the bottom of their group.
    <Animated.View
      layout={reduceMotion ? undefined : LinearTransition.duration(motion.check)}
      style={[styles.row, { borderBottomColor: colors.divider, backgroundColor: colors.background }]}
    >
      <Animated.View style={[styles.inner, faded]}>
        <TickCircle
          checked={done}
          accessibilityLabel={`${task.title} done`}
          onPress={() => onToggle(task, !done)}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={[task.title, important ? 'Important' : null, task.note, time]
            .filter(Boolean)
            .join(', ')}
          onPress={() => onOpen(task)}
          style={({ pressed }) => [styles.body, pressed && { backgroundColor: colors.backgroundAlt }]}
        >
          <View style={styles.text}>
            <Text weight={important ? 'semiBold' : undefined}>{task.title}</Text>
            {task.note ? (
              <Text variant="secondary" numberOfLines={2}>
                {task.note}
              </Text>
            ) : null}
            {important ? (
              <Text variant="caption" color="primary">
                Important
              </Text>
            ) : null}
          </View>
          <Text variant="caption" style={styles.time}>
            {time}
          </Text>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  row: { borderBottomWidth: size.hairline },
  // The tick target reaches into the screen padding so its circle lines up with the text above.
  inner: { flexDirection: 'row', alignItems: 'center', marginLeft: -(size.touchTarget - size.tickCircle) / 2 },
  body: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: size.listRow,
    paddingVertical: spacing.sm,
    paddingLeft: spacing.xs,
  },
  text: { flex: 1 },
  time: { textAlign: 'right' },
});
