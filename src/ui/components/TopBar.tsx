import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { screenPadding, size, spacing } from '../theme';
import { IconButton } from './IconButton';
import { Text } from './Text';

type TopBarProps = {
  title: string;
  /** A small line below the title. */
  subtitle?: string;
  showBack?: boolean;
};

// The round buttons are smaller than their touch targets; this lines them up with the padding.
const OVERHANG = (size.touchTarget - size.iconButton) / 2;

/** The header of a screen that was opened from another one. Tabs use `Canopy`. */
export function TopBar({ title, subtitle, showBack }: TopBarProps) {
  const router = useRouter();
  return (
    <View style={styles.bar}>
      {showBack ? (
        <View style={styles.back}>
          <IconButton round icon="chevronLeft" accessibilityLabel="Back" onPress={() => router.back()} />
        </View>
      ) : null}
      <View
        accessible
        accessibilityRole="header"
        accessibilityLabel={[title, subtitle].filter(Boolean).join(', ')}
        style={styles.titles}
      >
        <Text variant="screenTitle">{title}</Text>
        {subtitle ? <Text variant="caption">{subtitle}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: screenPadding,
    paddingVertical: spacing.sm,
  },
  back: { marginLeft: -OVERHANG, marginRight: spacing.sm },
  titles: { flex: 1, minHeight: size.touchTarget, justifyContent: 'center' },
});
