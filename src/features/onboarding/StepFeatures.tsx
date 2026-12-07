import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { trackers } from '@/features/registry';
import { SwitchRow } from '@/features/settings/rows';
import { useOnboardingStore } from '@/store/onboardingStore';
import { Button, Card, Divider, Text, TextField } from '@/ui/components';
import { spacing } from '@/ui/theme';

import { OnboardingFrame } from './OnboardingFrame';

export const HABIT_MAX_LENGTH = 40;

export function StepFeatures() {
  const router = useRouter();
  const features = useOnboardingStore((state) => state.features);
  const habit = useOnboardingStore((state) => state.habit);
  const setFeature = useOnboardingStore((state) => state.setFeature);
  const setHabit = useOnboardingStore((state) => state.setHabit);

  return (
    <OnboardingFrame step={2} footer={<Button variant="primary" label="Next" onPress={() => router.push('/onboarding/step3')} />}>
      <Text variant="screenTitle" accessibilityRole="header">
        Choose what to use.
      </Text>
      <Text variant="secondary">You can change this later in Settings. At least one stays on.</Text>
      <Card style={styles.card}>
        {trackers.map((tracker, index) => {
          const on = features.includes(tracker.id);
          return (
            <View key={tracker.id}>
              {index > 0 ? <Divider /> : null}
              <SwitchRow
                title={tracker.title}
                subtitle={tracker.description}
                value={on}
                // The last feature cannot be switched off.
                onChange={(value) => setFeature(tracker.id, value)}
                disabled={on && features.length === 1}
              />
              {tracker.id === 'streak' && on ? (
                <View style={styles.habit}>
                  <TextField
                    label="Habit name (optional, stays private)"
                    value={habit}
                    onChangeText={setHabit}
                    maxLength={HABIT_MAX_LENGTH}
                    returnKeyType="done"
                  />
                </View>
              ) : null}
            </View>
          );
        })}
      </Card>
    </OnboardingFrame>
  );
}

const styles = StyleSheet.create({
  card: { paddingVertical: spacing.xs },
  habit: { paddingBottom: spacing.md },
});
