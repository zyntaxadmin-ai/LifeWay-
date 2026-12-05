import { useEffect, type ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { motion } from '../theme';

type RiseProps = {
  /** Position in the entrance order. */
  order?: number;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

/** A card entering: it rises a little and fades in, each one after the last. */
export function Rise({ order = 0, style, children }: RiseProps) {
  const reduceMotion = useReducedMotion();
  const shown = useSharedValue(0);

  useEffect(() => {
    const delay = Math.min(order, motion.staggerLimit) * motion.stagger;
    shown.value = withDelay(
      delay,
      withTiming(1, { duration: motion.enter, easing: Easing.out(Easing.cubic) }),
    );
  }, [order, shown]);

  const entering = useAnimatedStyle(() => ({
    opacity: shown.value,
    transform: [{ translateY: reduceMotion ? 0 : (1 - shown.value) * motion.rise }],
  }));

  return <Animated.View style={[style, entering]}>{children}</Animated.View>;
}
