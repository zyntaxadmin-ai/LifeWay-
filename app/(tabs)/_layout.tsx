import { Tabs } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { trackers } from '@/features/registry';
import { useResumeFocus } from '@/features/routine/useResumeFocus';
import { useSettingsStore } from '@/store/settingsStore';
import { Icon, Text } from '@/ui/components';
import { fontFamily, maxFontScale, size, spacing, typography } from '@/ui/theme';
import { useTheme } from '@/ui/useTheme';

export default function TabsLayout() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const enabled = useSettingsStore((state) => state.settings.features_enabled);
  useResumeFocus();

  return (
    <Tabs
      backBehavior="history"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textCaption,
        tabBarAllowFontScaling: true,
        tabBarStyle: {
          height: size.tabBar + insets.bottom,
          paddingTop: spacing.xs,
          backgroundColor: colors.background,
          borderTopColor: colors.divider,
          borderTopWidth: size.hairline,
          elevation: 0,
        },
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      {trackers.map((tracker) => (
        <Tabs.Screen
          key={tracker.id}
          name={tracker.tabName}
          options={{
            title: tracker.title,
            href: enabled.includes(tracker.id) ? undefined : null,
            tabBarAccessibilityLabel: tracker.title,
            tabBarIcon: ({ focused }) => (
              <Icon name={tracker.icon} color={focused ? 'primary' : 'textCaption'} />
            ),
            tabBarLabel: ({ focused }) => (
              <Text
                variant="caption"
                maxFontSizeMultiplier={maxFontScale}
                numberOfLines={1}
                color={focused ? 'primary' : 'textCaption'}
                style={{ fontFamily: fontFamily.medium, lineHeight: typography.caption.lineHeight }}
              >
                {tracker.title}
              </Text>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
