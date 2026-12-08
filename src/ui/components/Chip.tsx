import { StyleSheet, View } from 'react-native';

import { radius, size, spacing } from '../theme';
import { useTheme } from '../useTheme';
import { Press } from './Press';
import { Text } from './Text';

type ChipProps = {
  label: string;
  onPress: () => void;
  /** Leave out for a chip that only does something, such as a quick pick. */
  selected?: boolean;
  accessibilityLabel?: string;
};

export function Chip({ label, selected, onPress, accessibilityLabel }: ChipProps) {
  const { colors } = useTheme();
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={selected === undefined ? undefined : { selected }}
      onPress={onPress}
      scaleTo={0.93}
      style={[styles.target]}
    >
      <View style={[styles.chip, { backgroundColor: selected ? colors.primaryTint : colors.field }]}>
        <Text variant="secondary" weight="medium" color={selected ? 'primary' : 'text'}>
          {label}
        </Text>
      </View>
    </Press>
  );
}

const styles = StyleSheet.create({
  target: { minHeight: size.touchTarget, minWidth: size.touchTarget, justifyContent: 'center' },
  chip: {
    minHeight: size.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
});
