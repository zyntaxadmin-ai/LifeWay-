import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { motion, radius, size } from '../theme';
import { useTheme } from '../useTheme';

type ProgressBarProps = {
  /** 0 to 1 */
  progress: number;
  accessibilityLabel: string;
};

export function ProgressBar({ progress, accessibilityLabel }: ProgressBarProps) {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const clamped = Math.min(1, Math.max(0, progress));
  const value = useSharedValue(clamped);

  useEffect(() => {
    value.value = reduceMotion
      ? clamped
      : withTiming(clamped, { duration: motion.progress, easing: Easing.out(Easing.ease) });
  }, [clamped, reduceMotion, value]);

  const fill = useAnimatedStyle(() => ({ width: `${value.value * 100}%` }));

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped * 100) }}
      style={[styles.track, { backgroundColor: colors.divider }]}
    >
      <Animated.View style={[styles.fill, { backgroundColor: colors.primary }, fill]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: size.progressBar, borderRadius: radius.bar, overflow: 'hidden' },
  fill: { height: size.progressBar, borderRadius: radius.bar },
});
