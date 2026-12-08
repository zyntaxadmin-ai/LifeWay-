import { StyleSheet, View } from 'react-native';

import { maxFontScale, radius, size } from '../theme';
import { useTheme } from '../useTheme';
import { Press } from './Press';
import { Text } from './Text';

type DayCircleProps = {
  label: string;
  accessibilityLabel: string;
  selected: boolean;
  onPress: () => void;
};

/** One of the seven weekday toggles of a repeating task. */
export function DayCircle({ label, accessibilityLabel, selected, onPress }: DayCircleProps) {
  const { colors } = useTheme();
  return (
    <Press
      accessibilityRole="checkbox"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={styles.target}
    >
      <View style={[styles.circle, { backgroundColor: selected ? colors.deep : colors.field }]}>
        <Text
          variant="caption"
          weight="semiBold"
          color={selected ? 'onPrimary' : 'text'}
          // The circle has a fixed size, so its letter grows only a little.
          maxFontSizeMultiplier={Math.min(maxFontScale, 1.15)}
        >
          {label}
        </Text>
      </View>
    </Press>
  );
}

const styles = StyleSheet.create({
  target: { flex: 1, minHeight: size.touchTarget, alignItems: 'center', justifyContent: 'center' },
  circle: {
    width: size.dayChip,
    height: size.dayChip,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
