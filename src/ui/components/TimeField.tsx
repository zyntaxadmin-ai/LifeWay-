import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { formatTime, type TimeFormat, type TimeString } from '@/domain/dates';

import { radius, size, spacing } from '../theme';
import { useTheme } from '../useTheme';
import { Press } from './Press';
import { Text } from './Text';
import { TimePickerDialog } from './TimePickerDialog';

type TimeFieldProps = {
  label: string;
  value: TimeString;
  onChange: (value: TimeString) => void;
  timeFormat: TimeFormat;
};

/** A tappable field that opens Life Line's own time picker. */
export function TimeField({ label, value, onChange, timeFormat }: TimeFieldProps) {
  const { colors } = useTheme();
  const shown = formatTime(value, timeFormat);

  const [open, setOpen] = useState(false);

  return (
    <View style={styles.wrap}>
      <Text variant="caption">{label}</Text>
      <Press
        accessibilityRole="button"
        accessibilityLabel={`${label}, ${shown}`}
        accessibilityHint="Opens the time picker"
        onPress={() => setOpen(true)}
        scaleTo={0.97}
      style={[styles.field,
          { backgroundColor: colors.field }]}
      >
        <Text variant="taskTitle" numberOfLines={1}>
          {shown}
        </Text>
      </Press>
      <TimePickerDialog
        visible={open}
        label={label}
        value={value}
        timeFormat={timeFormat}
        onClose={() => setOpen(false)}
        onSet={(next) => {
          setOpen(false);
          onChange(next);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs },
  field: {
    minHeight: size.field,
    justifyContent: 'center',
    borderRadius: radius.field,
    paddingHorizontal: spacing.md - spacing.xs,
  },
});
