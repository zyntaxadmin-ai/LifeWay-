import { Text as NativeText, type TextProps as NativeTextProps } from 'react-native';

import {
  fontFamily,
  maxFontScale,
  textColorForVariant,
  typography,
  type ColorTokens,
  type TextVariant,
} from '../theme';
import { useTheme } from '../useTheme';

export type TextProps = NativeTextProps & {
  variant?: TextVariant;
  color?: keyof ColorTokens;
  weight?: keyof typeof fontFamily;
};

export function Text({ variant = 'body', color, weight, style, ...rest }: TextProps) {
  const { colors } = useTheme();
  // Blue text uses its own, darker (or lighter, in dark theme) blue so it stays readable.
  const key = color === 'primary' ? 'primaryText' : (color ?? textColorForVariant[variant]);
  return (
    <NativeText
      maxFontSizeMultiplier={maxFontScale}
      {...rest}
      style={[
        typography[variant],
        { color: colors[key] },
        weight ? { fontFamily: fontFamily[weight] } : null,
        style,
      ]}
    />
  );
}
