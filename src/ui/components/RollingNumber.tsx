import { useEffect } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
} from 'react-native-reanimated';

import { maxFontScale, typography, type ColorTokens, type TextVariant } from '../theme';
import { Text } from './Text';

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

type Look = { variant: TextVariant; color?: keyof ColorTokens; height: number };

/** One column of 0 to 9 that rolls until its digit shows. */
function Digit({ digit, delay, variant, color, height }: Look & { digit: number; delay: number }) {
  const reduceMotion = useReducedMotion();
  const position = useSharedValue(reduceMotion ? digit : 0);

  useEffect(() => {
    position.value = reduceMotion ? digit : withDelay(delay, withSpring(digit, { duration: 900, dampingRatio: 0.85 }));
  }, [digit, delay, reduceMotion, position]);

  const rolled = useAnimatedStyle(() => ({ transform: [{ translateY: -position.value * height }] }), [height]);

  return (
    <View style={[styles.window, { height }]}>
      <Animated.View style={rolled}>
        {DIGITS.map((value) => (
          <Text key={value} variant={variant} color={color} style={[styles.digit, { height }]}>
            {value}
          </Text>
        ))}
      </Animated.View>
    </View>
  );
}

type RollingNumberProps = {
  /** Already formatted, such as "3,755" or "86%". Digits roll; the rest stays. */
  value: string | number;
  variant?: TextVariant;
  color?: keyof ColorTokens;
};

/**
 * A number whose digits roll into place when it appears and when it changes,
 * after the "rolling digits" pattern on 21st.dev.
 */
export function RollingNumber({ value, variant = 'numberMedium', color }: RollingNumberProps) {
  const { fontScale } = useWindowDimensions();
  const text = String(value);
  const height = Math.round((typography[variant].lineHeight ?? 24) * Math.min(fontScale, maxFontScale));
  const characters = [...text];

  return (
    <View accessible accessibilityLabel={text} style={styles.row}>
      {characters.map((character, index) => {
        // Keyed from the right, so 9 to 10 adds a column on the left.
        const key = characters.length - index;
        return /\d/.test(character) ? (
          <Digit key={key} digit={Number(character)} delay={index * 45} variant={variant} color={color} height={height} />
        ) : (
          <Text key={`${key}${character}`} variant={variant} color={color} style={{ height }}>
            {character}
          </Text>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  window: { overflow: 'hidden' },
  digit: { textAlign: 'center', fontVariant: ['tabular-nums'] },
});
