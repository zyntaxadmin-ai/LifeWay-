import { create } from 'zustand';

import { ALL_FEATURES, withFeature } from '@/domain/settings';
import type { FeatureId } from '@/domain/types';

type OnboardingState = {
  /** Choices made on the second screen. They are saved when onboarding finishes. */
  features: FeatureId[];
  habit: string;
  setFeature: (feature: FeatureId, enabled: boolean) => void;
  setHabit: (habit: string) => void;
  reset: () => void;
};

export const useOnboardingStore = create<OnboardingState>()((set) => ({
  features: [...ALL_FEATURES],
  habit: '',
  setFeature: (feature, enabled) =>
    set((state) => ({ features: withFeature(state.features, feature, enabled) })),
  setHabit: (habit) => set({ habit }),
  reset: () => set({ features: [...ALL_FEATURES], habit: '' }),
}));
