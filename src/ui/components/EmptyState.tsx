import { StyleSheet, View } from 'react-native';

import type { IconName } from '../icons';
import { radius, size, spacing } from '../theme';
import { useTheme } from '../useTheme';
import { Button } from './Button';
import { Icon } from './Icon';
import { Text } from './Text';

type EmptyStateProps = {
  message: string;
  icon?: IconName;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({ message, icon = 'sparkles', actionLabel, onAction }: EmptyStateProps) {
  const { colors } = useTheme();
  return (
    <View style={styles.wrap}>
      <View style={[styles.tile, { backgroundColor: colors.primaryTint }]}>
        <Icon name={icon} color="primaryText" />
      </View>
      <Text color="textSecondary" style={styles.message}>
        {message}
      </Text>
      {actionLabel && onAction ? <Button variant="tint" label={actionLabel} onPress={onAction} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingVertical: spacing.lg, alignItems: 'center', gap: spacing.sm },
  tile: {
    width: size.field,
    height: size.field,
    borderRadius: radius.field,
    alignItems: 'center',
    justifyContent: 'center',
  },
  message: { textAlign: 'center', maxWidth: 280 },
});
