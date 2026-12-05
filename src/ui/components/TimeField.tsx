import { StyleSheet, View } from 'react-native';

import { timeParts, toTimeString, type TimeFormat, type TimeString } from '@/domain/dates';

import { spacing } from '../theme';
import { SegmentedControl } from './SegmentedControl';
import { Stepper } from './Stepper';
import { Text } from './Text';

const MINUTE_STEP = 5;

type TimeFieldProps = {
  label: string;
  value: TimeString;
  onChange: (value: TimeString) => void;
  timeFormat: TimeFormat;
  inSheet?: boolean;
};

export function TimeField({ label, value, onChange, timeFormat, inSheet }: TimeFieldProps) {
  const { hours, minutes } = timeParts(value);
  const twelve = timeFormat === '12';
  const afternoon = hours >= 12;

  const setHours = (next: number) => onChange(toTimeString((next + 24) % 24, minutes));
  const setMinutes = (next: number) => onChange(toTimeString(hours, (next + 60) % 60));

  return (
    <View style={styles.wrap}>
      <Text variant="secondary">{label}</Text>
      <View style={styles.row}>
        <Stepper
          label="hour"
          inSheet={inSheet}
          value={twelve ? String(hours % 12 || 12) : String(hours).padStart(2, '0')}
          onDecrease={() => setHours(hours - 1)}
          onIncrease={() => setHours(hours + 1)}
          onType={(typed) => {
            if (twelve ? typed < 1 || typed > 12 : typed > 23) return false;
            setHours(twelve ? (typed % 12) + (afternoon ? 12 : 0) : typed);
            return true;
          }}
        />
        <Text variant="sectionHeading">:</Text>
        <Stepper
          label="minute"
          inSheet={inSheet}
          value={String(minutes).padStart(2, '0')}
          // Stepping lands on multiples of five.
          onDecrease={() => setMinutes(Math.ceil(minutes / MINUTE_STEP - 1) * MINUTE_STEP)}
          onIncrease={() => setMinutes(Math.floor(minutes / MINUTE_STEP + 1) * MINUTE_STEP)}
          onType={(typed) => {
            if (typed > 59) return false;
            setMinutes(typed);
            return true;
          }}
        />
      </View>
      {twelve ? (
        <SegmentedControl
          accessibilityLabel="AM or PM"
          options={[
            { value: 'am', label: 'AM' },
            { value: 'pm', label: 'PM' },
          ]}
          value={afternoon ? 'pm' : 'am'}
          onChange={(half) => setHours((hours % 12) + (half === 'pm' ? 12 : 0))}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
