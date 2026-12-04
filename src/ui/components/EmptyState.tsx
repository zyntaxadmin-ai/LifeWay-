import { StyleSheet, View } from 'react-native';

import { spacing } from '../theme';
import { Button } from './Button';
import { Text } from './Text';

type EmptyStateProps = {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({ message, actionLabel, onAction }: EmptyStateProps) {
  return (
    <View style={styles.wrap}>
      <Text color="textSecondary">{message}</Text>
      {actionLabel && onAction ? (
        <Button variant="text" label={actionLabel} onPress={onAction} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingVertical: spacing.md, alignItems: 'flex-start', gap: spacing.xs },
});
