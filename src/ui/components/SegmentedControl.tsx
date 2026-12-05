import { Pressable, StyleSheet, View } from 'react-native';

import { radius, shadow, size, spacing } from '../theme';
import { useTheme } from '../useTheme';
import { Text } from './Text';

type SegmentedControlProps<T extends string> = {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel: string;
};

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
}: SegmentedControlProps<T>) {
  const { colors } = useTheme();
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={[styles.track, { backgroundColor: colors.field }]}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityState={{ checked: selected }}
            onPress={() => onChange(option.value)}
            style={styles.segment}
          >
            <View style={[styles.pill, selected && [shadow.card, { backgroundColor: colors.surface }]]}>
              <Text
                variant="caption"
                weight={selected ? 'semiBold' : 'medium'}
                color={selected ? 'text' : 'textSecondary'}
                numberOfLines={1}
              >
                {option.label}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    borderRadius: radius.field,
    paddingHorizontal: spacing.xs,
  },
  segment: { flex: 1, minHeight: size.field, justifyContent: 'center' },
  pill: {
    minHeight: size.button,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.field - spacing.xs,
  },
});
