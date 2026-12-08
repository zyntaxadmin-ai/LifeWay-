import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';

import { radius, shadow, size, spacing, spring } from '../theme';
import { useTheme } from '../useTheme';
import { Text } from './Text';

type SegmentedControlProps<T extends string> = {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel: string;
  /** For a control on a deep blue surface. */
  onDeep?: boolean;
};

/** The chosen option sits on a thumb that slides to wherever you tap. */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
  onDeep,
}: SegmentedControlProps<T>) {
  const { colors, scheme } = useTheme();
  // In the dark theme the thumb has to be lighter than its track to be seen.
  const thumbColor = onDeep ? colors.onPrimary : scheme === 'dark' ? colors.border : colors.surface;
  const reduceMotion = useReducedMotion();
  const [width, setWidth] = useState(0);
  const index = Math.max(0, options.findIndex((option) => option.value === value));
  const slot = width > 0 ? (width - spacing.xs * 2) / options.length : 0;
  const x = useSharedValue(0);
  const [placed, setPlaced] = useState(false);

  useEffect(() => {
    if (slot === 0) return;
    // The first placement is silent; later changes slide.
    x.value = !placed || reduceMotion ? index * slot : withSpring(index * slot, spring.settle);
    if (!placed) setPlaced(true);
  }, [index, slot, reduceMotion, placed, x]);

  const thumb = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={[styles.track, { backgroundColor: onDeep ? colors.deepRaised : colors.field }]}
    >
      {slot > 0 ? (
        <Animated.View
          pointerEvents="none"
          style={[styles.thumb, shadow.card, { width: slot, backgroundColor: thumbColor }, thumb]}
        />
      ) : null}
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
            <Text
              variant="caption"
              weight={selected ? 'semiBold' : 'medium'}
              color={onDeep ? (selected ? 'deep' : 'onDeepMuted') : selected ? 'text' : 'textSecondary'}
              numberOfLines={1}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: 'row', borderRadius: radius.pill, padding: spacing.xs },
  thumb: { position: 'absolute', top: spacing.xs, bottom: spacing.xs, left: spacing.xs, borderRadius: radius.pill },
  segment: { flex: 1, minHeight: size.button - spacing.xs, alignItems: 'center', justifyContent: 'center' },
});
