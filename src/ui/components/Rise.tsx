import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, type ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { easing, motion } from '../theme';

type RiseProps = {
  /** Position in the entrance order. */
  order?: number;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

/**
 * A card entering: it rises a little and fades in, each one after the last. It
 * plays every time its screen comes into view, not only the first time. Use it
 * only inside a screen, never inside a sheet.
 */
export function Rise({ order = 0, style, children }: RiseProps) {
  const reduceMotion = useReducedMotion();
  const shown = useSharedValue(0);

  // Read through a ref, so a card that moves in the list does not play again.
  const position = useRef(order);
  position.current = order;

  useFocusEffect(
    useCallback(() => {
      const delay = Math.min(position.current, motion.staggerLimit) * motion.stagger;
      shown.value = withDelay(
        delay,
        withTiming(1, { duration: motion.enter, easing: Easing.bezier(...easing.out) }),
      );
      // Leaving the screen resets the card, so it can enter again on return.
      return () => {
        cancelAnimation(shown);
        shown.value = 0;
      };
    }, [shown]),
  );

  const entering = useAnimatedStyle(() => ({
    opacity: shown.value,
    transform: [{ translateY: reduceMotion ? 0 : (1 - shown.value) * motion.rise }],
  }));

  return <Animated.View style={[style, entering]}>{children}</Animated.View>;
}
