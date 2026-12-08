import { StyleSheet, View } from 'react-native';

import type { IconName } from '../icons';
import { opacity, radius, shadow, size, type ColorTokens } from '../theme';
import { useTheme } from '../useTheme';
import { Icon } from './Icon';
import { Press } from './Press';

type IconButtonProps = {
  icon: IconName;
  accessibilityLabel: string;
  onPress: () => void;
  color?: keyof ColorTokens;
  disabled?: boolean;
  /** A white circle behind the icon, as in screen headers. */
  round?: boolean;
  /** A quiet circle on a deep blue surface. */
  onDeep?: boolean;
};

export function IconButton({ icon, accessibilityLabel, onPress, color, disabled, round, onDeep }: IconButtonProps) {
  const { colors } = useTheme();
  const circled = round || onDeep;
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      scaleTo={0.88}
      style={[styles.target, disabled && { opacity: opacity.disabled }]}
    >
      <View
        style={
          circled
            ? [styles.circle, onDeep ? { backgroundColor: colors.deepRaised } : [shadow.card, { backgroundColor: colors.surface }]]
            : null
        }
      >
        <Icon name={icon} color={color ?? (onDeep ? 'onPrimary' : undefined)} size={circled ? size.iconSmall : size.icon} />
      </View>
    </Press>
  );
}

const styles = StyleSheet.create({
  target: { width: size.touchTarget, height: size.touchTarget, alignItems: 'center', justifyContent: 'center' },
  circle: {
    width: size.iconButton,
    height: size.iconButton,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
