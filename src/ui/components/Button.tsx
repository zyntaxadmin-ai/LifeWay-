import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import type { IconName } from '../icons';
import { opacity, radius, shadow, size, spacing, type ColorTokens } from '../theme';
import { useTheme } from '../useTheme';
import { Icon } from './Icon';
import { Press } from './Press';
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
  /** Takes the width it is given, for the main action of a screen or card. */
  block?: boolean;
  icon?: IconName;
  /** The small form used at the top of a sheet and inside rows. */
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
  variant: chosen,
  small,
  block,
  icon,
  disabled,
  accessibilityLabel,
  style,
}: ButtonProps) {
  const { colors } = useTheme();
  // A full width button is the main action unless it says otherwise.
  const variant = chosen ?? (block ? 'primary' : 'tint');
  const plain = variant === 'text' || variant === 'quiet' || variant === 'onDeepText';

  const surface = (): ViewStyle => {
    switch (variant) {
      case 'primary':
        return { backgroundColor: colors.primary };
      case 'tint':
        return { backgroundColor: colors.primaryTint };
      case 'outline':
        return { borderColor: colors.border, borderWidth: size.outline };
      case 'outlinePrimary':
        return { borderColor: colors.primary, borderWidth: size.outline };
      case 'onDeep':
        return { backgroundColor: colors.onPrimary };
      case 'onDeepOutline':
        return { backgroundColor: colors.deepRaised, borderColor: colors.deepTrack, borderWidth: size.outline };
      case 'text':
      case 'quiet':
      case 'onDeepText':
        return {};
    }
  };

  // `onDeep` keeps the deep blue text in both themes, since its face is always white.
  const color = labelColor[variant];

  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.target, block && styles.block, disabled && { opacity: opacity.disabled }, style]}
    >
      <View
        style={[
          styles.face,
          small && styles.small,
          !plain && styles.filled,
          variant === 'primary' && !disabled && !small && shadow.action,
          surface(),
        ]}
      >
        {icon ? <Icon name={icon} size={size.iconSmall} color={color} /> : null}
        <Text variant="secondary" weight="semiBold" color={color}>
          {label}
        </Text>
      </View>
    </Press>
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
  block: { alignSelf: 'stretch', flexGrow: 1 },
  face: {
    flexDirection: 'row',
    gap: spacing.sm,
    minHeight: size.button,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
  },
  small: { minHeight: size.pill },
  filled: { paddingHorizontal: spacing.lg },
});
