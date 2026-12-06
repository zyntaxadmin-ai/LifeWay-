import type { Href } from 'expo-router';

import type { InsightsProvider } from '@/domain/insights';
import type { FeatureId } from '@/domain/types';
import type { IconName } from '@/ui/icons';

export type TrackerDefinition = {
  id: FeatureId;
  title: string;
  /** One line for the onboarding feature list. */
  description: string;
  icon: IconName;
  /** File name of the screen inside app/(tabs). */
  tabName: string;
  route: Href;
  /** Loaded on demand so launch does not pay for Insights. */
  insights: () => Promise<InsightsProvider>;
  settings: { title: string; route: Href };
};

/**
 * Every tracker in the app. The tab bar, onboarding and Insights are built from
 * this list, so a new tracker is added here and in app/(tabs).
 */
export const trackers: readonly TrackerDefinition[] = [
  {
    id: 'routine',
    title: 'Routine',
    description: 'Plan your day and tick things off.',
    icon: 'routine',
    tabName: 'routine',
    route: '/routine',
    insights: () => import('./routine/insights').then((module) => module.routineInsights),
    settings: { title: 'Preferences', route: '/settings/preferences' },
  },
  {
    id: 'workout',
    title: 'Workout',
    description: 'Log workouts and rest days.',
    icon: 'workout',
    tabName: 'workout',
    route: '/workout',
    insights: () => import('./workout/insights').then((module) => module.workoutInsights),
    settings: { title: 'Preferences', route: '/settings/preferences' },
  },
  {
    id: 'streak',
    title: 'Streak',
    description: 'A private tracker for a habit you want to quit.',
    icon: 'streak',
    tabName: 'streak',
    route: '/streak',
    insights: () => import('./streak/insights').then((module) => module.streakInsights),
    settings: { title: 'Streak', route: '/settings/streak' },
  },
];

export function enabledTrackers(enabled: readonly FeatureId[]): TrackerDefinition[] {
  return trackers.filter((tracker) => enabled.includes(tracker.id));
}
