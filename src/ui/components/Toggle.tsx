import { useEffect } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { motion, opacity, radius, size } from '../theme';
import { useTheme } from '../useTheme';

const TRAVEL = size.toggleWidth - size.toggleThumb - size.toggleInset * 2;

/** The drawn switch on its own, for a control that is pressable as a whole. */
export function Switch({ value }: { value: boolean }) {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const position = useSharedValue(value ? TRAVEL : 0);

  useEffect(() => {
    const target = value ? TRAVEL : 0;
    position.value = reduceMotion ? target : withTiming(target, { duration: motion.toggle });
  }, [value, reduceMotion, position]);

  const thumb = useAnimatedStyle(() => ({ transform: [{ translateX: position.value }] }));
  const off = colors.control;
  const on = colors.primary;
  const track = useAnimatedStyle(
    () => ({ backgroundColor: interpolateColor(position.value, [0, TRAVEL], [off, on]) }),
    [off, on],
  );

  return (
    <Animated.View style={[styles.track, track]}>
      <Animated.View style={[styles.thumb, { backgroundColor: colors.onPrimary }, thumb]} />
    </Animated.View>
  );
}

type ToggleProps = {
  value: boolean;
  onChange: (value: boolean) => void;
  accessibilityLabel: string;
  disabled?: boolean;
};

export function Toggle({ value, onChange, accessibilityLabel, disabled }: ToggleProps) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: value, disabled: !!disabled }}
      disabled={disabled}
      onPress={() => onChange(!value)}
      style={[styles.target, disabled && { opacity: opacity.disabled }]}
    >
      <Switch value={value} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  target: {
    minWidth: size.touchTarget,
    height: size.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  track: {
    width: size.toggleWidth,
    height: size.toggleHeight,
    borderRadius: radius.pill,
    padding: size.toggleInset,
  },
  thumb: { width: size.toggleThumb, height: size.toggleThumb, borderRadius: radius.pill },
});
