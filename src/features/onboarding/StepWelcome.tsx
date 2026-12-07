import { useRouter } from 'expo-router';
import { StyleSheet } from 'react-native';

import { Button, Card, Text } from '@/ui/components';
import { shadow, spacing } from '@/ui/theme';
import { useTheme } from '@/ui/useTheme';

import { OnboardingFrame } from './OnboardingFrame';

export function StepWelcome() {
  const router = useRouter();
  const { colors } = useTheme();
  return (
    <OnboardingFrame step={1} footer={<Button variant="primary" label="Next" onPress={() => router.push('/onboarding/step2')} />}>
      <Card style={[styles.hero, shadow.hero, { backgroundColor: colors.deep }]}>
        <Text variant="numberLarge" color="onPrimary" accessibilityRole="header">
          Life Line
        </Text>
        <Text variant="sectionHeading" color="onPrimary">
          Build discipline & Aura
        </Text>
        <Text color="onDeepMuted">
          A routine, a workout log and a private streak. Everything stays on this device.
        </Text>
      </Card>
    </OnboardingFrame>
  );
}

const styles = StyleSheet.create({
  hero: { padding: spacing.lg, gap: spacing.sm, marginTop: spacing.lg },
});
