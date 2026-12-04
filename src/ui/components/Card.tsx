import { StyleSheet, View, type ViewProps } from 'react-native';

import { radius, size, spacing } from '../theme';
import { useTheme } from '../useTheme';

type CardProps = ViewProps & { large?: boolean };

export function Card({ large, style, ...rest }: CardProps) {
  const { colors } = useTheme();
  return (
    <View
      {...rest}
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: large ? radius.large : radius.card,
        },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: size.hairline, padding: spacing.md },
});
