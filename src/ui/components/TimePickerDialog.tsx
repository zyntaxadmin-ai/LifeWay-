import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  timeParts,
  toTimeString,
  type TimeFormat,
  type TimeString,
} from '@/domain/dates';

import { spacing } from '../theme';
import { Dialog } from './Dialog';
import { SegmentedControl } from './SegmentedControl';
import { Text } from './Text';
import { WheelPicker, type WheelOption } from './WheelPicker';

type TimePickerDialogProps = {
  visible: boolean;
  label: string;
  value: TimeString;
  timeFormat: TimeFormat;
  onClose: () => void;
  onSet: (value: TimeString) => void;
};

const pad = (value: number) => String(value).padStart(2, '0');

const PERIODS = [
  { value: 'am', label: 'AM' },
  { value: 'pm', label: 'PM' },
] as const;
type Period = (typeof PERIODS)[number]['value'];

const minuteOptions: WheelOption[] = Array.from({ length: 60 }, (_, value) => ({
  value,
  label: pad(value),
  accessibilityLabel: `${value} minutes`,
}));

/**
 * Life Line's own time picker: two wheels, hour and minute, in the app's colors.
 * Nothing here comes from the phone's system dialog.
 */
export function TimePickerDialog({ visible, label, value, timeFormat, onClose, onSet }: TimePickerDialogProps) {
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(0);
  const twelve = timeFormat === '12';

  useEffect(() => {
    if (!visible) return;
    const parts = timeParts(value);
    setHours(parts.hours);
    setMinutes(parts.minutes);
  }, [visible, value]);

  const period: Period = hours < 12 ? 'am' : 'pm';
  const shownHour = twelve ? hours % 12 || 12 : hours;
  const hourOptions = useMemo<WheelOption[]>(
    () =>
      twelve
        ? Array.from({ length: 12 }, (_, index) => ({
            value: index + 1,
            label: String(index + 1),
            accessibilityLabel: `Hour ${index + 1}`,
          }))
        : Array.from({ length: 24 }, (_, index) => ({
            value: index,
            label: pad(index),
            accessibilityLabel: `Hour ${index}`,
          })),
    [twelve],
  );

  const pickHour = (choice: number) =>
    setHours(twelve ? (choice % 12) + (period === 'pm' ? 12 : 0) : choice);

  const changePeriod = (next: Period) => {
    if (next !== period) setHours((current) => (current + 12) % 24);
  };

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
      <View style={styles.wheels}>
        <WheelPicker options={hourOptions} value={shownHour} onChange={pickHour} accessibilityLabel="Hour" />
        <Text variant="numberMedium">:</Text>
        <WheelPicker options={minuteOptions} value={minutes} onChange={setMinutes} accessibilityLabel="Minute" />
      </View>
      {twelve ? (
        <SegmentedControl options={PERIODS} value={period} onChange={changePeriod} accessibilityLabel="AM or PM" />
      ) : null}
    </Dialog>
  );
}

const styles = StyleSheet.create({
  wheels: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', columnGap: spacing.xs },
});
