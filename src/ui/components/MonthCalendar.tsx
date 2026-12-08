import { memo, useState } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, { FadeInLeft, FadeInRight, ReduceMotion } from 'react-native-reanimated';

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
import { Press } from './Press';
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
  // Which way the new month comes in from. Nothing moves on first show.
  const [direction, setDirection] = useState<-1 | 0 | 1>(0);
  const entering =
    direction === 0
      ? undefined
      : (direction > 0 ? FadeInRight : FadeInLeft).duration(260).reduceMotion(ReduceMotion.System);

  return (
    <View>
      <View style={styles.header}>
        <Text variant="sectionHeading" style={styles.title}>
          {formatMonthTitle(month)}
        </Text>
        <IconButton
          icon="chevronLeft"
          accessibilityLabel="Previous month"
          onPress={() => {
            setDirection(-1);
            onPreviousMonth();
          }}
        />
        <IconButton
          icon="chevronRight"
          accessibilityLabel="Next month"
          onPress={() => {
            setDirection(1);
            onNextMonth();
          }}
        />
      </View>
      <View style={styles.week} importantForAccessibility="no-hide-descendants">
        {weekdayInitials(weekStart).map((initial, index) => (
          <View key={index} style={styles.cell}>
            <Text variant="caption">{initial}</Text>
          </View>
        ))}
      </View>
      <Animated.View key={month} entering={entering}>
        {monthGrid(month, weekStart).map((week, row) => {
          const marks = week.map((date) => (date ? markFor(date) : 'empty'));
          return (
            <View key={row} style={styles.week}>
              {week.map((date, column) =>
                date ? (
                  <Day
                    key={date}
                    date={date}
                    mark={marks[column] ?? 'empty'}
                    // Good days that follow one another are joined by the line.
                    joinsPrevious={marks[column] === 'filled' && marks[column - 1] === 'filled'}
                    joinsNext={marks[column] === 'filled' && marks[column + 1] === 'filled'}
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
          );
        })}
      </Animated.View>
    </View>
  );
}

type DayProps = {
  date: DateString;
  mark: DayMark;
  joinsPrevious: boolean;
  joinsNext: boolean;
  isToday: boolean;
  note?: string;
  disabled: boolean;
  dimmed: boolean;
  onPress?: (date: DateString) => void;
};

const Day = memo(function Day({
  date,
  mark,
  joinsPrevious,
  joinsNext,
  isToday,
  note,
  disabled,
  dimmed,
  onPress,
}: DayProps) {
  const { colors } = useTheme();

  const surface: Record<DayMark, ViewStyle> = {
    filled: { backgroundColor: colors.primary },
    outlined: { borderWidth: size.outline, borderColor: colors.primary },
    slip: { backgroundColor: colors.slipFill },
    empty: isToday ? { backgroundColor: colors.field } : {},
  };
  const numeral: Record<DayMark, keyof ColorTokens> = {
    filled: 'onPrimary',
    outlined: 'text',
    slip: 'slipText',
    empty: isToday ? 'primary' : 'text',
  };

  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={[formatFullDate(date), isToday ? 'today' : null, note]
        .filter(Boolean)
        .join(', ')}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => onPress?.(date)}
      scaleTo={0.88}
      style={styles.cell}
    >
      {joinsPrevious ? <View style={[styles.link, styles.before, { backgroundColor: colors.primary }]} /> : null}
      {joinsNext ? <View style={[styles.link, styles.after, { backgroundColor: colors.primary }]} /> : null}
      <View style={[styles.day, surface[mark], dimmed && { opacity: opacity.disabled }]}>
        <Text variant="secondary" weight={isToday ? 'semiBold' : 'regular'} color={numeral[mark]}>
          {dayOfMonth(date)}
        </Text>
      </View>
    </Press>
  );
});

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.xs },
  title: { flex: 1 },
  week: { flexDirection: 'row' },
  cell: { flex: 1, minHeight: size.touchTarget, alignItems: 'center', justifyContent: 'center' },
  link: { position: 'absolute', height: spacing.xs, width: '50%' },
  before: { left: 0 },
  after: { right: 0 },
  day: {
    width: size.calendarDay,
    height: size.calendarDay,
    borderRadius: radius.day,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
