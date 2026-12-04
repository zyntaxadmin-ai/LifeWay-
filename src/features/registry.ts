import type { Href } from 'expo-router';

import type { DateString } from '@/domain/dates';
import type { FeatureId } from '@/domain/types';
import type { IconName } from '@/ui/icons';

export type InsightsSection = {
  summary: string;
  values: (number | null)[];
};

export type InsightsProvider = (dates: readonly DateString[]) => Promise<InsightsSection>;

export type TrackerDefinition = {
  id: FeatureId;
  title: string;
  /** One line for the onboarding feature list. */
  description: string;
  icon: IconName;
  /** File name of the screen inside app/(tabs). */
  tabName: string;
  route: Href;
  /** Loaded on demand so launch does not pay for Insights. null until the tracker has one. */
  insights: (() => Promise<InsightsProvider>) | null;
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
    insights: null,
    settings: { title: 'Preferences', route: '/settings' },
  },
  {
    id: 'workout',
    title: 'Workout',
    description: 'Log workouts and rest days.',
    icon: 'workout',
    tabName: 'workout',
    route: '/workout',
    insights: null,
    settings: { title: 'Preferences', route: '/settings' },
  },
  {
    id: 'streak',
    title: 'Streak',
    description: 'A private tracker for a habit you want to quit.',
    icon: 'streak',
    tabName: 'streak',
    route: '/streak',
    insights: null,
    settings: { title: 'Streak', route: '/settings' },
  },
];

export function enabledTrackers(enabled: readonly FeatureId[]): TrackerDefinition[] {
  return trackers.filter((tracker) => enabled.includes(tracker.id));
}
