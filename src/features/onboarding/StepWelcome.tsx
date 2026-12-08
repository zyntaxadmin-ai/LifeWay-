import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button, Rise, Text } from '@/ui/components';
import { radius, spacing } from '@/ui/theme';
import { useTheme } from '@/ui/useTheme';

import { LifeMark } from './LifeMark';
import { OnboardingFrame } from './OnboardingFrame';

export function StepWelcome() {
  const router = useRouter();
  const { colors } = useTheme();
  return (
    <OnboardingFrame step={1} footer={<Button block label="Next" onPress={() => router.push('/onboarding/step2')} />}>
      <View style={[styles.stage, { backgroundColor: colors.deep }]}>
        <LifeMark color={colors.onPrimary} />
      </View>
      <Rise order={4} style={styles.words}>
        <Text variant="numberLarge" accessibilityRole="header">
          Life Line
        </Text>
        <Text variant="sectionHeading" color="primary">
          Build discipline & Aura
        </Text>
        <Text color="textSecondary">
          A routine, a workout log and a private streak. Everything stays on this device.
        </Text>
      </Rise>
    </OnboardingFrame>
  );
}

const styles = StyleSheet.create({
  stage: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.canopy,
    paddingVertical: spacing.xl,
    marginTop: spacing.sm,
  },
  words: { gap: spacing.sm, paddingTop: spacing.md },
});
