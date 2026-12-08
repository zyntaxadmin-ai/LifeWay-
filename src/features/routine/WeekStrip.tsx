import { useCallback, useMemo } from 'react';
import { StyleSheet, View, type AccessibilityActionEvent } from 'react-native';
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
import { Press, Text } from '@/ui/components';
import { gap, motion, radius, size, spacing } from '@/ui/theme';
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
            const color = isSelected ? 'deep' : 'onPrimary';
            return (
              <Press
                key={date}
                accessibilityRole="button"
                accessibilityLabel={`${formatFullDate(date)}${isToday ? ', today' : ''}`}
                accessibilityState={{ selected: isSelected }}
                accessibilityActions={ACTIONS}
                onAccessibilityAction={onAction}
                onPress={() => onSelect(date)}
                scaleTo={0.92}
                style={[styles.day, isSelected && { backgroundColor: colors.onPrimary }]}
              >
                <Text variant="caption" color={isSelected ? 'deep' : 'onDeepMuted'}>
                  {initials[index]}
                </Text>
                <Text variant="taskTitle" color={color}>
                  {dayOfMonth(date)}
                </Text>
                {/* Today keeps a warm dot even when another day is chosen. */}
                <View style={[styles.dot, isToday && { backgroundColor: isSelected ? colors.primary : colors.aura }]} />
              </Press>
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
    gap: 2,
    borderRadius: radius.pill,
  },
  dot: { width: spacing.xs + 1, height: spacing.xs + 1, borderRadius: radius.pill },
});
