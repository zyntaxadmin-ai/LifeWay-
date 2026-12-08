import { Tabs } from 'expo-router/js-tabs';
import type { ComponentProps } from 'react';
import { useReducedMotion } from 'react-native-reanimated';

import { useNotificationTaps } from '@/features/notifications/useNotificationTaps';
import { trackers } from '@/features/registry';
import { useResumeFocus } from '@/features/routine/useResumeFocus';
import { useResumeUrge } from '@/features/streak/useResumeUrge';
import type { FeatureId } from '@/domain/types';
import { useSettingsStore } from '@/store/settingsStore';
import { useUiStore } from '@/store/uiStore';
import { FloatingTabBar, type TabItem } from '@/ui/components';
import type { IconName } from '@/ui/icons';
import { useTheme } from '@/ui/useTheme';

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

type TabDefinition = { name: string; title: string; icon: IconName; feature: FeatureId | null };

/**
 * The tabs from left to right. Insights is always there; the others follow the
 * features that are on. The + button sits beside the bar.
 */
const TABS: readonly TabDefinition[] = [
  ...trackers
    .filter((tracker) => tracker.id !== 'streak')
    .map((tracker): TabDefinition => ({
      name: tracker.tabName,
      title: tracker.title,
      icon: tracker.icon,
      feature: tracker.id,
    })),
  { name: 'insights', title: 'Insights', icon: 'insights', feature: null },
  ...trackers
    .filter((tracker) => tracker.id === 'streak')
    .map((tracker): TabDefinition => ({
      name: tracker.tabName,
      title: tracker.title,
      icon: tracker.icon,
      feature: tracker.id,
    })),
];

const isShown = (tab: TabDefinition, enabled: readonly FeatureId[]) =>
  tab.feature === null || enabled.includes(tab.feature);

function TabBar({ state, emitter, navigateToTab }: TabBarProps) {
  const enabled = useSettingsStore((store) => store.settings.features_enabled);

  const go = (name: string) => {
    const index = state.routes.findIndex((route) => route.name === name);
    const route = state.routes[index];
    if (!route) return;
    const active = state.index === index;
    const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
    if (!active && !event.defaultPrevented) navigateToTab(route.key);
  };

  const items = TABS.filter((tab) => isShown(tab, enabled)).flatMap((tab): TabItem[] => {
    const index = state.routes.findIndex((route) => route.name === tab.name);
    const route = state.routes[index];
    if (!route) return [];
    return [{ key: route.key, label: tab.title, icon: tab.icon, active: state.index === index, onPress: () => go(tab.name) }];
  });

  // Adding a task belongs to Routine, so the button is there only while Routine is on.
  const action = enabled.includes('routine')
    ? {
        label: 'Add a task',
        onPress: () => {
          useUiStore.getState().requestAddTask(true);
          go('routine');
        },
      }
    : undefined;

  return <FloatingTabBar items={items} action={action} />;
}

export default function TabsLayout() {
  const { colors } = useTheme();
  const enabled = useSettingsStore((state) => state.settings.features_enabled);
  const reduceMotion = useReducedMotion();
  useResumeFocus();
  useResumeUrge();
  useNotificationTaps();

  return (
    <Tabs
      backBehavior="history"
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{
        headerShown: false,
        // Tabs are peers, so they cross fade instead of sliding.
        animation: reduceMotion ? 'none' : 'fade',
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{ title: tab.title, href: isShown(tab, enabled) ? undefined : null }}
        />
      ))}
    </Tabs>
  );
}
