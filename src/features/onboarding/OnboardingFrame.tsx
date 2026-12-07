import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { IconButton, ProgressBar, Screen } from '@/ui/components';
import { screenPadding, size, spacing } from '@/ui/theme';

export const ONBOARDING_STEPS = 3;

type OnboardingFrameProps = {
  step: 1 | 2 | 3;
  footer: ReactNode;
  children: ReactNode;
};

/** The shared shell of the three screens: a back arrow, a thin progress bar and the actions. */
export function OnboardingFrame({ step, footer, children }: OnboardingFrameProps) {
  const router = useRouter();
  return (
    <Screen
      header={
        <View style={styles.header}>
          <View style={styles.back}>
            {step > 1 ? (
              <IconButton round icon="chevronLeft" accessibilityLabel="Back" onPress={() => router.back()} />
            ) : null}
          </View>
          <View style={styles.progress}>
            <ProgressBar progress={step / ONBOARDING_STEPS} accessibilityLabel={`Step ${step} of ${ONBOARDING_STEPS}`} />
          </View>
        </View>
      }
      footer={footer}
    >
      {children}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: screenPadding,
    paddingTop: spacing.sm,
    minHeight: size.touchTarget + spacing.sm,
  },
  back: { width: size.touchTarget, marginLeft: -spacing.sm },
  progress: { flex: 1, marginRight: size.touchTarget - spacing.sm },
});
