import { memo, useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { motion, opacity, radius, shadow, size, spacing } from '../theme';
import { useTheme } from '../useTheme';
import { Text } from './Text';
import { TickCircle } from './TickCircle';

type TaskCardProps = {
  title: string;
  note: string | null;
  /** Already formatted for the time setting. */
  time: string;
  important: boolean;
  done: boolean;
  onToggle: () => void;
  onPress: () => void;
};

export const TaskCard = memo(function TaskCard({
  title,
  note,
  time,
  important,
  done,
  onToggle,
  onPress,
}: TaskCardProps) {
  const { colors } = useTheme();
  const level = useSharedValue(done ? opacity.completed : 1);

  useEffect(() => {
    level.value = withTiming(done ? opacity.completed : 1, { duration: motion.check });
  }, [done, level]);

  const faded = useAnimatedStyle(() => ({ opacity: level.value }));

  return (
    <Animated.View style={[styles.card, shadow.card, { backgroundColor: colors.surface }, faded]}>
      <TickCircle checked={done} accessibilityLabel={`${title} done`} onPress={onToggle} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={[title, important ? 'Important' : null, note, time]
          .filter(Boolean)
          .join(', ')}
        onPress={onPress}
        style={({ pressed }) => [styles.body, pressed && { opacity: opacity.pressed }]}
      >
        <View style={styles.text}>
          <Text variant="taskTitle">{title}</Text>
          {note ? (
            <Text variant="secondary" numberOfLines={2}>
              {note}
            </Text>
          ) : null}
          {important ? (
            <Text variant="caption" weight="semiBold" color="primary">
              Important
            </Text>
          ) : null}
        </View>
        <View style={[styles.time, { backgroundColor: colors.field }]}>
          <Text variant="caption" weight="medium">
            {time}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.card,
    paddingLeft: spacing.xs,
    paddingRight: spacing.md - spacing.xs,
  },
  body: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: size.listRow + spacing.sm,
    paddingVertical: spacing.md - spacing.xs,
    paddingLeft: spacing.xs,
  },
  text: { flex: 1 },
  time: { borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
});
