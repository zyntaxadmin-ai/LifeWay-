import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import {
  timeParts,
  toTimeString,
  type TimeFormat,
  type TimeString,
} from '@/domain/dates';

import { opacity, radius, size, spacing } from '../theme';
import { useTheme } from '../useTheme';
import { Dialog } from './Dialog';
import { SegmentedControl } from './SegmentedControl';
import { Text } from './Text';

type Part = 'hour' | 'minute';
type Period = 'am' | 'pm';

type TimePickerDialogProps = {
  visible: boolean;
  label: string;
  value: TimeString;
  timeFormat: TimeFormat;
  onClose: () => void;
  onSet: (value: TimeString) => void;
};

const PERIODS = [
  { value: 'am', label: 'AM' },
  { value: 'pm', label: 'PM' },
] as const;

const pad = (value: number) => String(value).padStart(2, '0');

/** Every fifth minute, plus the current one when it falls between. */
function minuteChoices(current: number): number[] {
  const steps = Array.from({ length: 12 }, (_, index) => index * 5);
  return steps.includes(current) ? steps : [...steps, current].sort((a, b) => a - b);
}

type CellProps = { label: string; accessibilityLabel: string; selected: boolean; onPress: () => void };

function Cell({ label, accessibilityLabel, selected, onPress }: CellProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.cell,
        { backgroundColor: selected ? colors.primary : colors.field },
        pressed && { opacity: opacity.pressed },
      ]}
    >
      <Text weight="medium" color={selected ? 'onPrimary' : 'text'}>
        {label}
      </Text>
    </Pressable>
  );
}

/**
 * Life Line's own time picker: pick the hour, then the minute, in the app's colors.
 * Nothing here comes from the phone's system dialog.
 */
export function TimePickerDialog({ visible, label, value, timeFormat, onClose, onSet }: TimePickerDialogProps) {
  const { colors } = useTheme();
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(0);
  const [part, setPart] = useState<Part>('hour');
  const twelve = timeFormat === '12';

  useEffect(() => {
    if (!visible) return;
    const parts = timeParts(value);
    setHours(parts.hours);
    setMinutes(parts.minutes);
    setPart('hour');
  }, [visible, value]);

  const period: Period = hours < 12 ? 'am' : 'pm';
  const shownHour = twelve ? hours % 12 || 12 : hours;
  const hourChoices = useMemo(
    () => (twelve ? Array.from({ length: 12 }, (_, index) => index + 1) : Array.from({ length: 24 }, (_, index) => index)),
    [twelve],
  );
  const minuteOptions = useMemo(() => minuteChoices(minutes), [minutes]);

  const pickHour = (choice: number) => {
    setHours(twelve ? (choice % 12) + (period === 'pm' ? 12 : 0) : choice);
    setPart('minute');
  };

  const changePeriod = (next: Period) => {
    if (next !== period) setHours((current) => (current + 12) % 24);
  };

  const Part = ({ which, text, accessibilityLabel }: { which: Part; text: string; accessibilityLabel: string }) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected: part === which }}
      onPress={() => setPart(which)}
      style={[styles.part, { backgroundColor: part === which ? colors.primaryTint : colors.field }]}
    >
      <Text variant="numberMedium" color={part === which ? 'primary' : 'text'}>
        {text}
      </Text>
    </Pressable>
  );

  return (
    <Dialog
      visible={visible}
      title={label}
      onClose={onClose}
      actions={[
        { label: 'Cancel', onPress: onClose },
        { label: 'Set time', onPress: () => onSet(toTimeString(hours, minutes)) },
      ]}
    >
      <View style={styles.header}>
        <Part which="hour" text={pad(shownHour)} accessibilityLabel={`Hour, ${shownHour}`} />
        <Text variant="numberMedium">:</Text>
        <Part which="minute" text={pad(minutes)} accessibilityLabel={`Minute, ${pad(minutes)}`} />
        {twelve ? (
          <View style={styles.period}>
            <SegmentedControl options={PERIODS} value={period} onChange={changePeriod} accessibilityLabel="AM or PM" />
          </View>
        ) : null}
      </View>
      <Text variant="caption" accessibilityLiveRegion="polite">
        {part === 'hour' ? 'Choose the hour' : 'Choose the minute'}
      </Text>
      <View accessibilityRole="radiogroup" accessibilityLabel={part === 'hour' ? 'Hour' : 'Minute'} style={styles.grid}>
        {part === 'hour'
          ? hourChoices.map((choice) => (
              <Cell
                key={choice}
                label={twelve ? String(choice) : pad(choice)}
                accessibilityLabel={`Hour ${choice}`}
                selected={choice === shownHour}
                onPress={() => pickHour(choice)}
              />
            ))
          : minuteOptions.map((choice) => (
              <Cell
                key={choice}
                label={pad(choice)}
                accessibilityLabel={`${choice} minutes`}
                selected={choice === minutes}
                onPress={() => setMinutes(choice)}
              />
            ))}
      </View>
    </Dialog>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', columnGap: spacing.xs, paddingVertical: spacing.xs },
  part: {
    minWidth: size.touchTarget + spacing.md,
    minHeight: size.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.field,
    paddingHorizontal: spacing.sm,
  },
  period: { marginLeft: spacing.sm, flex: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.xs, rowGap: spacing.xs, paddingVertical: spacing.xs },
  cell: {
    width: size.touchTarget,
    height: size.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
  },
});
