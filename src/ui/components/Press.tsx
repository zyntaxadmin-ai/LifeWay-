import { Pressable, StyleSheet, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { easing, motion, opacity, pressScale, spring } from '../theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export type PressProps = Omit<PressableProps, 'style'> & {
  style?: StyleProp<ViewStyle>;
  /** How far it shrinks under the finger. Large cards use a gentler value. */
  scaleTo?: number;
};

/**
 * The one way things are pressed in Life Line: it gives way on press in and
 * springs back on release. With reduce motion it only dims.
 */
export function Press({ style, scaleTo = pressScale, onPressIn, onPressOut, disabled, ...rest }: PressProps) {
  const reduceMotion = useReducedMotion();
  const held = useSharedValue(0);

  // The resting opacity comes from `style`, so a disabled look survives the animation.
  const rest0 = StyleSheet.flatten(style)?.opacity;
  const resting = typeof rest0 === 'number' ? rest0 : 1;
  const dim = (1 - opacity.pressed) * (reduceMotion ? 1 : 0.4);

  const pressed = useAnimatedStyle(
    () => ({
      opacity: resting * (1 - Math.max(0, held.value) * dim),
      transform: [{ scale: reduceMotion ? 1 : 1 - held.value * (1 - scaleTo) }],
    }),
    [resting, dim, reduceMotion, scaleTo],
  );

  return (
    <AnimatedPressable
      {...rest}
      disabled={disabled}
      onPressIn={(event) => {
        held.value = withTiming(1, { duration: motion.press, easing: Easing.bezier(...easing.out) });
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        held.value = withSpring(0, spring.pop);
        onPressOut?.(event);
      }}
      style={[style, pressed]}
    />
  );
}
