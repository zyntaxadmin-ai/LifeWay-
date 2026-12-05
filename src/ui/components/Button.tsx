import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { opacity, radius, size, spacing, type ColorTokens } from '../theme';
import { useTheme } from '../useTheme';
import { Text } from './Text';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'text' | 'quiet';

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  large?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

const labelColor: Record<ButtonVariant, keyof ColorTokens> = {
  primary: 'onPrimary',
  secondary: 'text',
  outline: 'primary',
  text: 'primary',
  quiet: 'text',
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  large,
  disabled,
  accessibilityLabel,
  style,
}: ButtonProps) {
  const { colors } = useTheme();

  const surface = (pressed: boolean): ViewStyle => {
    switch (variant) {
      case 'primary':
        return { backgroundColor: pressed ? colors.primaryPressed : colors.primary };
      case 'secondary':
        return {
          backgroundColor: pressed ? colors.backgroundAlt : colors.surface,
          borderColor: colors.border,
          borderWidth: size.hairline,
        };
      case 'outline':
        return {
          backgroundColor: pressed ? colors.primaryTint : colors.transparent,
          borderColor: colors.primary,
          borderWidth: size.hairline,
        };
      case 'text':
      case 'quiet':
        return { backgroundColor: colors.transparent, opacity: pressed ? opacity.pressed : 1 };
    }
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        variant === 'text' || variant === 'quiet' ? styles.text : styles.filled,
        large && styles.large,
        surface(pressed),
        disabled && { opacity: opacity.disabled },
        style,
      ]}
    >
      <Text variant="body" weight="semiBold" color={labelColor[variant]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: size.touchTarget,
    minWidth: size.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    borderRadius: radius.card,
  },
  filled: { paddingHorizontal: spacing.lg },
  text: { alignItems: 'flex-start' },
  large: { minHeight: size.buttonLarge },
});
