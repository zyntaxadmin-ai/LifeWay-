import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { opacity, radius, size, spacing, type ColorTokens } from '../theme';
import { useTheme } from '../useTheme';
import { Text } from './Text';

/** `primary` is the solid blue pill, kept for Save. */
export type ButtonVariant =
  | 'primary'
  | 'tint'
  | 'outline'
  | 'outlinePrimary'
  | 'text'
  | 'quiet'
  // The forms used on a deep blue card.
  | 'onDeep'
  | 'onDeepOutline'
  | 'onDeepText';

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  /** The 36 high form used at the top of a sheet and inside rows. */
  small?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

const labelColor: Record<ButtonVariant, keyof ColorTokens> = {
  primary: 'onPrimary',
  tint: 'primary',
  outline: 'text',
  outlinePrimary: 'primary',
  text: 'primary',
  quiet: 'textSecondary',
  onDeep: 'deep',
  onDeepOutline: 'onPrimary',
  onDeepText: 'onDeepMuted',
};

export function Button({
  label,
  onPress,
  variant = 'tint',
  small,
  disabled,
  accessibilityLabel,
  style,
}: ButtonProps) {
  const { colors } = useTheme();
  const plain = variant === 'text' || variant === 'quiet' || variant === 'onDeepText';

  const surface = (pressed: boolean): ViewStyle => {
    switch (variant) {
      case 'primary':
        return { backgroundColor: pressed ? colors.primaryPressed : colors.primary };
      case 'tint':
        return { backgroundColor: colors.primaryTint, opacity: pressed ? opacity.pressed : 1 };
      case 'outline':
        return {
          backgroundColor: pressed ? colors.field : colors.transparent,
          borderColor: colors.border,
          borderWidth: size.outline,
        };
      case 'outlinePrimary':
        return {
          backgroundColor: pressed ? colors.primaryTint : colors.transparent,
          borderColor: colors.primary,
          borderWidth: size.outline,
        };
      case 'onDeep':
        return { backgroundColor: colors.onPrimary, opacity: pressed ? opacity.pressed : 1 };
      case 'onDeepOutline':
        return {
          borderColor: colors.deepTrack,
          borderWidth: size.outline,
          opacity: pressed ? opacity.pressed : 1,
        };
      case 'text':
      case 'quiet':
      case 'onDeepText':
        return { opacity: pressed ? opacity.pressed : 1 };
    }
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.target, disabled && { opacity: opacity.disabled }, style]}
    >
      {({ pressed }) => (
        <View
          style={[styles.face, small && styles.small, !plain && styles.filled, surface(pressed)]}
        >
          <Text variant="secondary" weight="semiBold" color={labelColor[variant]}>
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // Never stretches: a button is only as wide as its label needs.
  target: {
    alignSelf: 'flex-start',
    minHeight: size.touchTarget,
    minWidth: size.touchTarget,
    justifyContent: 'center',
  },
  face: {
    minHeight: size.button,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
  },
  small: { minHeight: size.pill },
  filled: { paddingHorizontal: spacing.md + spacing.xs },
});
