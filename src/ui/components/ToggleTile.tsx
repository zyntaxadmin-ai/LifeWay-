import { StyleSheet, View } from 'react-native';

import type { IconName } from '../icons';
import { radius, size, spacing } from '../theme';
import { useTheme } from '../useTheme';
import { Icon } from './Icon';
import { Press } from './Press';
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
    <Press
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      onPress={() => onChange(!value)}
      scaleTo={0.97}
      style={[styles.tile,
        { backgroundColor: colors.field }]}
    >
      <View style={styles.top}>
        <Icon name={icon} size={size.iconSmall} color={value ? 'primary' : 'textSecondary'} />
        <Switch value={value} />
      </View>
      <Text variant="secondary" weight="semiBold" color="text">
        {label}
      </Text>
    </Press>
  );
}

const styles = StyleSheet.create({
  tile: { flex: 1, borderRadius: radius.field, padding: spacing.md - spacing.xs, gap: spacing.sm },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
