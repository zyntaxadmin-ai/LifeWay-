import { StyleSheet, View, type ViewProps } from 'react-native';

import { radius, shadow, spacing } from '../theme';
import { useTheme } from '../useTheme';

export function Card({ style, ...rest }: ViewProps) {
  const { colors } = useTheme();
  return <View {...rest} style={[styles.card, shadow.card, { backgroundColor: colors.surface }, style]} />;
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.card, padding: spacing.md + 2 },
});
