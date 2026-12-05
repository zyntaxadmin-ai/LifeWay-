import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { screenPadding, size, spacing } from '../theme';
import { IconButton } from './IconButton';
import { Text } from './Text';

type TopBarProps = {
  title: string;
  /** A small line above the title, such as the weekday above a date. */
  caption?: string;
  /** A small line below the title. */
  subtitle?: string;
  showBack?: boolean;
  /** Insights and Settings, shown on every tab screen. */
  showActions?: boolean;
};

// The round buttons are smaller than their touch targets; this lines them up with the padding.
const OVERHANG = (size.touchTarget - size.button) / 2;

export function TopBar({ title, caption, subtitle, showBack, showActions }: TopBarProps) {
  const router = useRouter();
  return (
    <View style={styles.bar}>
      {showBack ? (
        <View style={styles.back}>
          <IconButton
            round
            icon="chevronLeft"
            accessibilityLabel="Back"
            onPress={() => router.back()}
          />
        </View>
      ) : null}
      <View
        accessible
        accessibilityRole="header"
        accessibilityLabel={[caption, title, subtitle].filter(Boolean).join(', ')}
        style={styles.titles}
      >
        {caption ? <Text variant="caption">{caption}</Text> : null}
        <Text variant="screenTitle">{title}</Text>
        {subtitle ? <Text variant="caption">{subtitle}</Text> : null}
      </View>
      {showActions ? (
        <View style={styles.actions}>
          <IconButton
            round
            icon="insights"
            accessibilityLabel="Insights"
            onPress={() => router.push('/insights')}
          />
          <IconButton
            round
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
    alignItems: 'center',
    paddingHorizontal: screenPadding,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
  back: { marginLeft: -OVERHANG, marginRight: spacing.sm },
  actions: { flexDirection: 'row', marginRight: -OVERHANG },
  titles: { flex: 1, minHeight: size.touchTarget, justifyContent: 'center' },
});
