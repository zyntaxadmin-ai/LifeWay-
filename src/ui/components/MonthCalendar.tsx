import { memo } from 'react';
import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';

import {
  dayOfMonth,
  formatFullDate,
  formatMonthTitle,
  monthGrid,
  weekdayInitials,
  type DateString,
  type MonthString,
  type WeekStart,
} from '@/domain/dates';

import { opacity, radius, size, spacing, type ColorTokens } from '../theme';
import { useTheme } from '../useTheme';
import { IconButton } from './IconButton';
import { Text } from './Text';

export type DayMark = 'filled' | 'outlined' | 'slip' | 'empty';

type MonthCalendarProps = {
  month: MonthString;
  weekStart: WeekStart;
  today: DateString;
  markFor: (date: DateString) => DayMark;
  /** Spoken after the date, for example "done" or "rest day". */
  describe?: (date: DateString) => string | undefined;
  isDisabled?: (date: DateString) => boolean;
  onPressDay?: (date: DateString) => void;
  onPreviousMonth: () => void;
  onNextMonth: () => void;
};

export function MonthCalendar({
  month,
  weekStart,
  today,
  markFor,
  describe,
  isDisabled,
  onPressDay,
  onPreviousMonth,
  onNextMonth,
}: MonthCalendarProps) {
  return (
    <View>
      <View style={styles.header}>
        <Text variant="sectionHeading" style={styles.title}>
          {formatMonthTitle(month)}
        </Text>
        <IconButton icon="chevronLeft" accessibilityLabel="Previous month" onPress={onPreviousMonth} />
        <IconButton icon="chevronRight" accessibilityLabel="Next month" onPress={onNextMonth} />
      </View>
      <View style={styles.week} importantForAccessibility="no-hide-descendants">
        {weekdayInitials(weekStart).map((initial, index) => (
          <View key={index} style={styles.cell}>
            <Text variant="caption">{initial}</Text>
          </View>
        ))}
      </View>
      {monthGrid(month, weekStart).map((week, row) => (
        <View key={row} style={styles.week}>
          {week.map((date, column) =>
            date ? (
              <Day
                key={date}
                date={date}
                mark={markFor(date)}
                isToday={date === today}
                note={describe?.(date)}
                disabled={!onPressDay || !!isDisabled?.(date)}
                dimmed={!!isDisabled?.(date)}
                onPress={onPressDay}
              />
            ) : (
              <View key={`blank-${column}`} style={styles.cell} />
            ),
          )}
        </View>
      ))}
    </View>
  );
}

type DayProps = {
  date: DateString;
  mark: DayMark;
  isToday: boolean;
  note?: string;
  disabled: boolean;
  dimmed: boolean;
  onPress?: (date: DateString) => void;
};

const Day = memo(function Day({ date, mark, isToday, note, disabled, dimmed, onPress }: DayProps) {
  const { colors } = useTheme();

  const surface: Record<DayMark, ViewStyle> = {
    filled: { backgroundColor: colors.primary },
    outlined: { borderWidth: size.hairline, borderColor: colors.primary },
    slip: { backgroundColor: colors.slipFill },
    empty: {},
  };
  const numeral: Record<DayMark, keyof ColorTokens> = {
    filled: 'onPrimary',
    outlined: 'text',
    slip: 'slipText',
    empty: isToday ? 'primary' : 'text',
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[formatFullDate(date), isToday ? 'today' : null, note]
        .filter(Boolean)
        .join(', ')}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => onPress?.(date)}
      style={styles.cell}
    >
      <View style={[styles.day, surface[mark], dimmed && { opacity: opacity.disabled }]}>
        <Text variant="secondary" weight={isToday ? 'semiBold' : 'regular'} color={numeral[mark]}>
          {dayOfMonth(date)}
        </Text>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.xs },
  title: { flex: 1 },
  week: { flexDirection: 'row' },
  cell: { flex: 1, minHeight: size.touchTarget, alignItems: 'center', justifyContent: 'center' },
  day: {
    width: size.calendarDay,
    height: size.calendarDay,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
