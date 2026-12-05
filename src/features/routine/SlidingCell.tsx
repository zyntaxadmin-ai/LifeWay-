import { useRef, type ReactNode } from 'react';
import type { LayoutChangeEvent, StyleProp, ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { motion } from '@/ui/theme';

type SlidingCellProps = {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  onLayout?: (event: LayoutChangeEvent) => void;
};

/**
 * A list cell that glides to its new place when the order changes. The layout
 * jumps at once; the cell is offset back to where it was and slides from there,
 * so only a transform is animated.
 */
export function SlidingCell({ children, style, onLayout }: SlidingCellProps) {
  const reduceMotion = useReducedMotion();
  const offset = useSharedValue(0);
  const lastY = useRef<number | null>(null);

  const moved = (event: LayoutChangeEvent) => {
    onLayout?.(event);
    const { y } = event.nativeEvent.layout;
    if (lastY.current !== null && lastY.current !== y && !reduceMotion) {
      offset.value = lastY.current - y;
      offset.value = withTiming(0, { duration: motion.check, easing: Easing.out(Easing.cubic) });
    }
    lastY.current = y;
  };

  const sliding = useAnimatedStyle(() => ({ transform: [{ translateY: offset.value }] }));

  return (
    <Animated.View onLayout={moved} style={[style, sliding]}>
      {children}
    </Animated.View>
  );
}
