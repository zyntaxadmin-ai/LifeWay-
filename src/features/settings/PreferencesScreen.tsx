import { StyleSheet } from 'react-native';

import type { TimeFormat, WeekStart } from '@/domain/dates';
import type { ThemePreference } from '@/domain/settings';
import { trackers } from '@/features/registry';
import { useSettingsStore } from '@/store/settingsStore';
import { Screen, SegmentedControl, Stepper, Text, TopBar } from '@/ui/components';

import { setFeatureEnabled } from './actions';
import { ControlRow, SettingsSection, SwitchRow } from './rows';
import { useSetting } from './useSetting';

const WEEK_STARTS: { value: WeekStart; label: string }[] = [
  { value: 'mon', label: 'Monday' },
  { value: 'sun', label: 'Sunday' },
  { value: 'sat', label: 'Saturday' },
];
const THEMES: { value: ThemePreference; label: string }[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
];
const TIME_FORMATS: { value: TimeFormat; label: string }[] = [
  { value: '12', label: '12-hour' },
  { value: '24', label: '24-hour' },
];

export function PreferencesScreen() {
  const [weekStart, setWeekStart] = useSetting('week_start');
  const [theme, setTheme] = useSetting('theme');
  const [timeFormat, setTimeFormat] = useSetting('time_format');
  const [goal, setGoal] = useSetting('weekly_workout_goal');
  const [focus, setFocus] = useSetting('focus_default_minutes');
  const enabled = useSettingsStore((state) => state.settings.features_enabled);

  return (
    <Screen header={<TopBar title="Preferences" showBack />}>
      <SettingsSection title="Display">
        <ControlRow title="Week starts on">
          <SegmentedControl options={WEEK_STARTS} value={weekStart} onChange={setWeekStart} accessibilityLabel="Week starts on" />
        </ControlRow>
        <ControlRow title="Theme">
          <SegmentedControl options={THEMES} value={theme} onChange={setTheme} accessibilityLabel="Theme" />
        </ControlRow>
        <ControlRow title="Time format">
          <SegmentedControl options={TIME_FORMATS} value={timeFormat} onChange={setTimeFormat} accessibilityLabel="Time format" />
        </ControlRow>
      </SettingsSection>
      <SettingsSection title="Goals">
        <ControlRow title="Weekly workout goal">
          <Stepper
            label="days a week"
            value={String(goal)}
            canDecrease={goal > 1}
            canIncrease={goal < 7}
            onDecrease={() => setGoal(goal - 1)}
            onIncrease={() => setGoal(goal + 1)}
          />
        </ControlRow>
        <ControlRow title="Default focus length">
          <Stepper
            label="minutes"
            value={String(focus)}
            canDecrease={focus > 5}
            canIncrease={focus < 120}
            onDecrease={() => setFocus(focus - 5)}
            onIncrease={() => setFocus(focus + 5)}
          />
        </ControlRow>
      </SettingsSection>
      <SettingsSection title="Features">
        {trackers.map((tracker) => {
          const on = enabled.includes(tracker.id);
          return (
            <SwitchRow
              key={tracker.id}
              title={tracker.title}
              subtitle={tracker.description}
              value={on}
              // At least one feature stays on.
              disabled={on && enabled.length === 1}
              onChange={(value) => void setFeatureEnabled(tracker.id, value)}
            />
          );
        })}
      </SettingsSection>
      <Text variant="caption" style={styles.note}>
        Data is kept when a feature is off.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({ note: { paddingBottom: 8 } });
