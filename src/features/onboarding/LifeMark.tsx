import { useEffect } from 'react';
import Animated, {
  Easing,
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { easing, motion } from '@/ui/theme';

const AnimatedPath = Animated.createAnimatedComponent(Path);

/** The two joined loops of the logo, as one stroke on a 256 unit square. */
const LINE =
  'M16 195 C52 195 110 135 110 91 C110 72 100 61 87 61 C68 61 58 90 58 141 C58 188 74 215 100 215 ' +
  'C142 215 204 130 204 77 C204 56 193 41 178 41 C155 41 146 75 146 133 C146 186 162 215 192 215 ' +
  'C212 215 227 205 240 181';
/** Its length, measured along the curves. */
const LENGTH = 885;

/** The mark writes itself: one continuous line. */
export function LifeMark({ color, size = 176 }: { color: string; size?: number }) {
  const reduceMotion = useReducedMotion();
  const drawn = useSharedValue(reduceMotion ? 1 : 0);

  useEffect(() => {
    drawn.value = reduceMotion
      ? 1
      : withDelay(250, withTiming(1, { duration: motion.draw, easing: Easing.bezier(...easing.inOut) }));
  }, [reduceMotion, drawn]);

  const stroke = useAnimatedProps(() => ({
    strokeDashoffset: LENGTH * (1 - drawn.value),
    opacity: drawn.value > 0.001 ? 1 : 0,
  }));

  return (
    <Svg width={size} height={size} viewBox="0 0 256 256" accessibilityElementsHidden importantForAccessibility="no">
      <AnimatedPath
        animatedProps={stroke}
        d={LINE}
        fill="none"
        stroke={color}
        strokeWidth={24}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={[LENGTH, LENGTH]}
      />
    </Svg>
  );
}
