import { Pressable, StyleSheet, View } from 'react-native';

import type { IconName } from '../icons';
import { opacity, radius, size, spacing } from '../theme';
import { useTheme } from '../useTheme';
import { Icon } from './Icon';
import { Text } from './Text';
import { Switch } from './Toggle';

type ToggleTileProps = {
  icon: IconName;
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
};

/** A switch with its icon and label. The whole tile is the control. */
export function ToggleTile({ icon, label, value, onChange }: ToggleTileProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      onPress={() => onChange(!value)}
      style={({ pressed }) => [
        styles.tile,
        { backgroundColor: colors.field },
        pressed && { opacity: opacity.pressed },
      ]}
    >
      <View style={styles.top}>
        <Icon name={icon} size={size.iconSmall} color={value ? 'primary' : 'textSecondary'} />
        <Switch value={value} />
      </View>
      <Text variant="secondary" weight="semiBold" color="text">
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: { flex: 1, borderRadius: radius.field, padding: spacing.md - spacing.xs, gap: spacing.sm },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
