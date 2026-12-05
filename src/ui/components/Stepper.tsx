import { StyleSheet, View } from 'react-native';

import { radius, size } from '../theme';
import { useTheme } from '../useTheme';
import { IconButton } from './IconButton';
import { Text } from './Text';

type StepperProps = {
  /** What is being changed, for screen readers: "minutes". */
  label: string;
  value: string;
  onDecrease: () => void;
  onIncrease: () => void;
  canDecrease?: boolean;
  canIncrease?: boolean;
};

export function Stepper({
  label,
  value,
  onDecrease,
  onIncrease,
  canDecrease = true,
  canIncrease = true,
}: StepperProps) {
  const { colors } = useTheme();
  return (
    <View style={[styles.row, { backgroundColor: colors.field }]}>
      <IconButton
        icon="minus"
        accessibilityLabel={`Decrease ${label}`}
        onPress={onDecrease}
        disabled={!canDecrease}
      />
      <View accessible accessibilityLabel={`${value} ${label}`} style={styles.value}>
        <Text variant="sectionHeading">{value}</Text>
      </View>
      <IconButton
        icon="plus"
        accessibilityLabel={`Increase ${label}`}
        onPress={onIncrease}
        disabled={!canIncrease}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: radius.field,
  },
  value: { minWidth: size.stepperValue, alignItems: 'center' },
});
