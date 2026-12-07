import { Tabs } from 'expo-router/js-tabs';
import type { ComponentProps } from 'react';

import { useNotificationTaps } from '@/features/notifications/useNotificationTaps';
import { trackers } from '@/features/registry';
import { useResumeFocus } from '@/features/routine/useResumeFocus';
import { useResumeUrge } from '@/features/streak/useResumeUrge';
import { useSettingsStore } from '@/store/settingsStore';
import { FloatingTabBar, type TabItem } from '@/ui/components';
import { useTheme } from '@/ui/useTheme';

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

function TabBar({ state, emitter, navigateToTab }: TabBarProps) {
  const enabled = useSettingsStore((store) => store.settings.features_enabled);
  const items = trackers
    .filter((tracker) => enabled.includes(tracker.id))
    .flatMap((tracker): TabItem[] => {
      const index = state.routes.findIndex((route) => route.name === tracker.tabName);
      const route = state.routes[index];
      if (!route) return [];
      const active = state.index === index;
      return [
        {
          key: route.key,
          label: tracker.title,
          icon: tracker.icon,
          active,
          onPress: () => {
            const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!active && !event.defaultPrevented) navigateToTab(route.key);
          },
        },
      ];
    });
  return <FloatingTabBar items={items} />;
}

export default function TabsLayout() {
  const { colors } = useTheme();
  const enabled = useSettingsStore((state) => state.settings.features_enabled);
  useResumeFocus();
  useResumeUrge();
  useNotificationTaps();

  return (
    <Tabs
      backBehavior="history"
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.background } }}
    >
      {trackers.map((tracker) => (
        <Tabs.Screen
          key={tracker.id}
          name={tracker.tabName}
          options={{
            title: tracker.title,
            href: enabled.includes(tracker.id) ? undefined : null,
          }}
        />
      ))}
    </Tabs>
  );
}
