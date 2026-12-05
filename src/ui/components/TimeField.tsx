import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Pressable, StyleSheet, View } from 'react-native';

import {
  formatTime,
  timeParts,
  toTimeString,
  type TimeFormat,
  type TimeString,
} from '@/domain/dates';

import { opacity, radius, size, spacing } from '../theme';
import { useTheme } from '../useTheme';
import { Text } from './Text';

type TimeFieldProps = {
  label: string;
  value: TimeString;
  onChange: (value: TimeString) => void;
  timeFormat: TimeFormat;
};

/** A tappable field that opens the system time picker. */
export function TimeField({ label, value, onChange, timeFormat }: TimeFieldProps) {
  const { colors } = useTheme();
  const shown = formatTime(value, timeFormat);

  const pick = () => {
    const { hours, minutes } = timeParts(value);
    const start = new Date();
    start.setHours(hours, minutes, 0, 0);
    DateTimePickerAndroid.open({
      mode: 'time',
      value: start,
      is24Hour: timeFormat === '24',
      onValueChange: (_event, picked) =>
        onChange(toTimeString(picked.getHours(), picked.getMinutes())),
    });
  };

  return (
    <View style={styles.wrap}>
      <Text variant="caption">{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}, ${shown}`}
        accessibilityHint="Opens the time picker"
        onPress={pick}
        style={({ pressed }) => [
          styles.field,
          { backgroundColor: colors.field },
          pressed && { opacity: opacity.pressed },
        ]}
      >
        <Text variant="taskTitle" numberOfLines={1}>
          {shown}
        </Text>
      </Pressable>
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
