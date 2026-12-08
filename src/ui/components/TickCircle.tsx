import { useEffect, useRef } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import { easing, motion, size, spring } from '../theme';
import { useTheme } from '../useTheme';

const AnimatedPath = Animated.createAnimatedComponent(Path);

// The check is drawn on a 24 unit grid. Its two segments add up to this length.
const CHECK_PATH = 'M7 12.5 L10.5 16 L17 8.5';
const CHECK_LENGTH = 15;

type TickCircleProps = {
  checked: boolean;
  onPress: () => void;
  accessibilityLabel: string;
};

export function TickCircle({ checked, onPress, accessibilityLabel }: TickCircleProps) {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const drawn = useSharedValue(checked ? 1 : 0);
  const scale = useSharedValue(1);
  const was = useRef(checked);

  useEffect(() => {
    drawn.value = withTiming(checked ? 1 : 0, {
      duration: motion.check,
      easing: Easing.bezier(...easing.out),
    });
    // The circle pops only when it has just been ticked, never on first paint.
    if (checked && !was.current && !reduceMotion) {
      scale.value = withSequence(withTiming(0.82, { duration: motion.press }), withSpring(1, spring.pop));
    }
    was.current = checked;
  }, [checked, reduceMotion, drawn, scale]);

  const popped = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  // With reduce motion on, the check fades in instead of being drawn.
  const checkProps = useAnimatedProps(() => ({
    strokeDashoffset: reduceMotion ? 0 : CHECK_LENGTH * (1 - drawn.value),
    opacity: reduceMotion ? drawn.value : drawn.value === 0 ? 0 : 1,
  }));

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked }}
      onPress={onPress}
      style={styles.target}
    >
      <Animated.View style={popped}>
        <Svg width={size.tickCircle} height={size.tickCircle} viewBox="0 0 24 24">
          <Circle
            cx={12}
            cy={12}
            r={11}
            fill={checked ? colors.primary : colors.surface}
            stroke={checked ? colors.primary : colors.control}
            strokeWidth={size.tickStroke}
          />
          <AnimatedPath
            animatedProps={checkProps}
            d={CHECK_PATH}
            fill="none"
            stroke={colors.onPrimary}
            strokeWidth={size.checkStroke}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={[CHECK_LENGTH, CHECK_LENGTH]}
          />
        </Svg>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  target: {
    width: size.touchTarget,
    height: size.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
