import { memo, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { gap, motion, opacity, radius, shadow, size, spacing } from '../theme';
import { useTheme } from '../useTheme';
import { Icon } from './Icon';
import { Press } from './Press';
import { Text } from './Text';
import { TickCircle } from './TickCircle';

type TaskCardProps = {
  title: string;
  note: string | null;
  /** Already formatted for the time setting. */
  time: string;
  important: boolean;
  done: boolean;
  /** The line does not run past the first and last task of the day. */
  first?: boolean;
  last?: boolean;
  onToggle: () => void;
  onPress: () => void;
};

/** One task, threaded on the day's line through its tick circle. */
export const TaskCard = memo(function TaskCard({
  title,
  note,
  time,
  important,
  done,
  first,
  last,
  onToggle,
  onPress,
}: TaskCardProps) {
  const { colors } = useTheme();
  const level = useSharedValue(done ? opacity.completed : 1);

  useEffect(() => {
    level.value = withTiming(done ? opacity.completed : 1, { duration: motion.check });
  }, [done, level]);

  const faded = useAnimatedStyle(() => ({ opacity: level.value }));
  const line = done ? colors.primary : colors.border;

  return (
    <View style={styles.row}>
      <View style={styles.rail}>
        <View style={[styles.line, styles.above, { backgroundColor: first ? colors.transparent : line }]} />
        <TickCircle checked={done} accessibilityLabel={`${title} done`} onPress={onToggle} />
        <View style={[styles.line, styles.below, { backgroundColor: last ? colors.transparent : line }]} />
      </View>
      <Animated.View style={[styles.wrap, faded]}>
        <Press
          accessibilityRole="button"
          accessibilityLabel={[title, important ? 'Important' : null, note, time]
            .filter(Boolean)
            .join(', ')}
          onPress={onPress}
          scaleTo={0.98}
          style={[styles.card, shadow.card, { backgroundColor: colors.surface }]}
        >
          <View style={styles.meta}>
            <Text variant="caption" weight="semiBold" color="primary">
              {time}
            </Text>
            {important ? <Icon name="star" size={size.iconSmall} color="aura" /> : null}
          </View>
          <Text variant="taskTitle" style={done && styles.struck}>
            {title}
          </Text>
          {note ? (
            <Text variant="secondary" numberOfLines={2}>
              {note}
            </Text>
          ) : null}
        </Press>
      </Animated.View>
    </View>
  );
});

// The touch target is wider than the drawn circle; the line reaches into that space.
const REACH = (size.touchTarget - size.tickCircle) / 2 - gap.tight / 2;

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'stretch', gap: spacing.sm },
  rail: { width: size.rail, alignItems: 'center', marginVertical: -gap.card / 2 },
  line: { flex: 1, width: size.railLine },
  above: { marginBottom: -REACH },
  below: { marginTop: -REACH },
  wrap: { flex: 1 },
  card: {
    minHeight: size.listRow + spacing.md,
    justifyContent: 'center',
    borderRadius: radius.card,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + spacing.xs,
  },
  meta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  struck: { textDecorationLine: 'line-through' },
});
