import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { screenPadding, size, spacing } from '../theme';
import { IconButton } from './IconButton';
import { Text } from './Text';

type TopBarProps = {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  /** Insights and Settings, shown on every tab screen. */
  showActions?: boolean;
};

export function TopBar({ title, subtitle, showBack, showActions }: TopBarProps) {
  const router = useRouter();
  return (
    <View style={styles.bar}>
      {showBack ? (
        <View style={styles.back}>
          <IconButton icon="chevronLeft" accessibilityLabel="Back" onPress={() => router.back()} />
        </View>
      ) : null}
      <View style={styles.titles}>
        <Text variant="screenTitle" accessibilityRole="header">
          {title}
        </Text>
        {subtitle ? <Text variant="caption">{subtitle}</Text> : null}
      </View>
      {showActions ? (
        <View style={styles.actions}>
          <IconButton
            icon="insights"
            accessibilityLabel="Insights"
            onPress={() => router.push('/insights')}
          />
          <IconButton
            icon="settings"
            accessibilityLabel="Settings"
            onPress={() => router.push('/settings')}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: screenPadding,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
  // Pulls the icons out so their glyphs line up with the screen padding.
  back: { marginLeft: -spacing.md, marginRight: spacing.xs },
  actions: { flexDirection: 'row', marginRight: -spacing.md },
  titles: { flex: 1, minHeight: size.touchTarget, justifyContent: 'center' },
});
