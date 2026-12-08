import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { easing, motion, radius, size } from '../theme';
import { useTheme } from '../useTheme';

type ProgressBarProps = {
  /** 0 to 1 */
  progress: number;
  accessibilityLabel: string;
  /** For a bar that sits on a deep blue surface. */
  onDeep?: boolean;
};

export function ProgressBar({ progress, accessibilityLabel, onDeep }: ProgressBarProps) {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const clamped = Math.min(1, Math.max(0, progress));
  const [width, setWidth] = useState(0);
  // Starts empty, so the bar fills from the left when it first appears.
  const value = useSharedValue(0);

  useEffect(() => {
    value.value = reduceMotion
      ? clamped
      : withTiming(clamped, { duration: motion.progress, easing: Easing.bezier(...easing.out) });
  }, [clamped, reduceMotion, value]);

  // The full length fill slides in from the left, so no layout property moves.
  const fill = useAnimatedStyle(
    () => ({ transform: [{ translateX: (value.value - 1) * width }] }),
    [width],
  );

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped * 100) }}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={[styles.track, { backgroundColor: onDeep ? colors.deepTrack : colors.divider }]}
    >
      {width > 0 ? (
        <Animated.View
          style={[styles.fill, { backgroundColor: onDeep ? colors.onPrimary : colors.primary }, fill]}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: size.progressBar, borderRadius: radius.bar, overflow: 'hidden' },
  fill: { height: size.progressBar, borderRadius: radius.bar },
});
