import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { BREATHE_IN_MS, BREATHE_OUT_MS } from '@/domain/urge';
import { Text } from '@/ui/components';
import { motion, opacity, radius, size, spacing } from '@/ui/theme';
import { useTheme } from '@/ui/useTheme';

type BreathingCircleProps = {
  breath: 'in' | 'out';
  /** Time left in this half of the breath. */
  remainingMs: number;
};

/** Rings that open on the way in and close on the way out. */
export function BreathingCircle({ breath, remainingMs }: BreathingCircleProps) {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const full = breath === 'in' ? 1 : 0;
  const length = breath === 'in' ? BREATHE_IN_MS : BREATHE_OUT_MS;
  const done = 1 - remainingMs / length;
  // 0 is at rest and 1 is full. A resumed session starts part way.
  const fill = useSharedValue(breath === 'in' ? done : 1 - done);

  useEffect(() => {
    fill.value = withTiming(full, {
      duration: remainingMs,
      easing: Easing.inOut(Easing.sin),
      reduceMotion: ReduceMotion.Never,
    });
    // Runs once for each half: remainingMs is only its starting point.
  }, [breath]);

  // With reduced motion the circle keeps its size and only its opacity changes.
  const breathing = useAnimatedStyle(() =>
    reduceMotion
      ? { opacity: opacity.disabled + (1 - opacity.disabled) * fill.value }
      : { transform: [{ scale: size.breathRest + (1 - size.breathRest) * fill.value }] },
  );

  return (
    <View style={styles.wrap}>
      <Animated.View style={[styles.circle, styles.outer, { borderColor: colors.primary }, breathing]}>
        <View style={[styles.middle, { backgroundColor: colors.primaryTint }]}>
          <View style={[styles.core, { backgroundColor: colors.primary }]} />
        </View>
      </Animated.View>
      <Animated.View key={breath} entering={FadeIn.duration(motion.toggle)}>
        <Text variant="sectionHeading" accessibilityLiveRegion="polite">
          {breath === 'in' ? 'Breathe in' : 'Breathe out'}
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: spacing.lg },
  circle: {
    width: size.breathCircle,
    height: size.breathCircle,
    borderRadius: radius.pill,
    borderWidth: size.outline,
  },
  outer: { alignItems: 'center', justifyContent: 'center' },
  middle: {
    width: size.breathCircle * 0.8,
    height: size.breathCircle * 0.8,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  core: { width: size.breathCircle * 0.3, height: size.breathCircle * 0.3, borderRadius: radius.pill },
});
