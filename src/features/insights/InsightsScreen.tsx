import { useEffect, useMemo, useState } from 'react';
import { StyleSheet } from 'react-native';

import { formatShortMonthDay } from '@/domain/dates';
import {
  observation,
  periodDates,
  PERIODS,
  type InsightsProvider,
  type InsightsSection,
  type Period,
} from '@/domain/insights';
import { enabledTrackers } from '@/features/registry';
import { auraSection } from '@/features/rank/insights';
import { useAuraStore } from '@/store/auraStore';
import { selectStreakOpen, useLockStore } from '@/store/lockStore';
import { useSettingsStore } from '@/store/settingsStore';
import { useUiStore } from '@/store/uiStore';
import { Canopy, Card, Rise, RollingNumber, Screen, SegmentedControl, Text } from '@/ui/components';
import { LineChart } from '@/ui/components/LineChart';
import { spacing } from '@/ui/theme';

import { useInsightsData } from './useInsightsData';

function SectionCard({ section, startLabel, endLabel }: { section: InsightsSection; startLabel: string; endLabel: string }) {
  return (
    <Card style={styles.section}>
      <Text variant="sectionHeading" accessibilityRole="header">
        {section.title}
      </Text>
      <RollingNumber value={section.value} />
      <Text variant="secondary">{section.caption}</Text>
      <LineChart
        values={section.values}
        max={section.max}
        accessibilityLabel={section.label}
        startLabel={startLabel}
        endLabel={endLabel}
      />
    </Card>
  );
}

export function InsightsScreen() {
  const today = useUiStore((state) => state.today);
  const features = useSettingsStore((state) => state.settings.features_enabled);
  const streakLockOn = useSettingsStore((state) => state.settings.streak_lock_enabled);
  const streakOpen = useLockStore(selectStreakOpen);
  const aura = useAuraStore((state) => state.state);
  const data = useInsightsData(today);
  const [period, setPeriod] = useState<Period>('week');
  const [providers, setProviders] = useState<{ id: string; provider: InsightsProvider }[] | null>(null);

  // Streak numbers stay hidden while its lock is on and has not been opened.
  const streakVisible = !streakLockOn || streakOpen;
  const shown = useMemo(
    () => enabledTrackers(features).filter((tracker) => tracker.id !== 'streak' || streakVisible),
    [features, streakVisible],
  );

  // The chart code is loaded here, not at launch.
  useEffect(() => {
    let current = true;
    Promise.all(shown.map(async (tracker) => ({ id: tracker.id, provider: await tracker.insights() })))
      .then((loaded) => {
        if (current) setProviders(loaded);
      })
      .catch(() => undefined);
    return () => {
      current = false;
    };
  }, [shown]);

  const dates = useMemo(() => periodDates(period, today), [period, today]);
  const ready = data !== null && providers !== null;

  const sections = useMemo(() => {
    if (!data || !providers) return [];
    const context = { data, dates, today, period };
    return [...providers.map(({ provider }) => provider(context)), auraSection(aura, dates, period)];
  }, [data, providers, dates, today, period, aura]);

  const sentence = data
    ? observation({ data, features, today, period, streakVisible })
    : '';
  const startLabel = formatShortMonthDay(dates[0] ?? today);
  const endLabel = formatShortMonthDay(today);

  return (
    <Screen
      tabbed
      canopy={
        <Canopy title="Insights">
          <SegmentedControl onDeep options={PERIODS} value={period} onChange={setPeriod} accessibilityLabel="Period" />
          {ready ? (
            <Rise order={0}>
              <Text variant="taskTitle" color="onPrimary" accessibilityLiveRegion="polite">
                {sentence}
              </Text>
            </Rise>
          ) : null}
        </Canopy>
      }
    >
      {ready ? (
        <>
          {sections.map((section, index) => (
            <Rise key={section.id} order={index + 1}>
              <SectionCard section={section} startLabel={startLabel} endLabel={endLabel} />
            </Rise>
          ))}
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.xs },
});
