import { useCallback, useMemo } from 'react';
import { Pressable, StyleSheet, View, type AccessibilityActionEvent } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { FadeIn } from 'react-native-reanimated';

import {
  addDaysTo,
  dayOfMonth,
  formatFullDate,
  weekDates,
  weekdayInitials,
  type DateString,
  type WeekStart,
} from '@/domain/dates';
import { Text } from '@/ui/components';
import { gap, motion, radius, shadow, size, spacing } from '@/ui/theme';
import { useTheme } from '@/ui/useTheme';

type WeekStripProps = {
  selected: DateString;
  today: DateString;
  weekStart: WeekStart;
  onSelect: (date: DateString) => void;
};

const ACTIONS = [
  { name: 'nextWeek', label: 'Next week' },
  { name: 'previousWeek', label: 'Previous week' },
];

export function WeekStrip({ selected, today, weekStart, onSelect }: WeekStripProps) {
  const { colors } = useTheme();
  const dates = useMemo(() => weekDates(selected, weekStart), [selected, weekStart]);
  const initials = weekdayInitials(weekStart);

  const moveWeek = useCallback(
    (direction: 1 | -1) => onSelect(addDaysTo(selected, 7 * direction)),
    [selected, onSelect],
  );

  const swipe = usePanGesture({
    runOnJS: true,
    activeOffsetX: [-spacing.md, spacing.md],
    failOffsetY: [-spacing.md, spacing.md],
    onDeactivate: (event) => {
      if (event.canceled || Math.abs(event.translationX) < size.swipeDistance) return;
      moveWeek(event.translationX < 0 ? 1 : -1);
    },
  });

  const onAction = (event: AccessibilityActionEvent) =>
    moveWeek(event.nativeEvent.actionName === 'nextWeek' ? 1 : -1);

  return (
    <GestureDetector gesture={swipe}>
      <View collapsable={false}>
        <Animated.View key={dates[0]} entering={FadeIn.duration(motion.fade)} style={styles.week}>
          {dates.map((date, index) => {
            const isSelected = date === selected;
            const isToday = date === today;
            const color = isSelected ? 'onPrimary' : isToday ? 'primary' : undefined;
            const fill = isSelected ? colors.deep : colors.surface;
            return (
              <Pressable
                key={date}
                accessibilityRole="button"
                accessibilityLabel={`${formatFullDate(date)}${isToday ? ', today' : ''}`}
                accessibilityState={{ selected: isSelected }}
                accessibilityActions={ACTIONS}
                onAccessibilityAction={onAction}
                onPress={() => onSelect(date)}
                style={[styles.day, shadow.card, { backgroundColor: fill }]}
              >
                <Text variant="caption" color={isSelected ? 'onDeepMuted' : color}>
                  {initials[index]}
                </Text>
                <Text variant="taskTitle" color={color}>
                  {dayOfMonth(date)}
                </Text>
              </Pressable>
            );
          })}
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  week: { flexDirection: 'row', gap: gap.tight },
  day: {
    flex: 1,
    minHeight: size.weekDay,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    borderRadius: radius.field,
  },
});
