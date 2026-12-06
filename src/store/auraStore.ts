import { create } from 'zustand';

import { EMPTY_AURA, RANKS, type AuraState } from '@/domain/rank';

type AuraStoreState = {
  state: AuraState;
  /** 'Rank: Grand Master.' after a rank up, until the Rank screen is opened. */
  announcement: string | null;
  apply: (state: AuraState, rankedUp: boolean) => void;
  clearAnnouncement: () => void;
  reset: () => void;
};

export const useAuraStore = create<AuraStoreState>()((set) => ({
  state: EMPTY_AURA,
  announcement: null,
  apply: (state, rankedUp) =>
    set((current) => ({
      state,
      announcement: rankedUp ? `Rank: ${RANKS[state.rank]?.name ?? ''}.` : current.announcement,
    })),
  clearAnnouncement: () => set({ announcement: null }),
  reset: () => set({ state: EMPTY_AURA, announcement: null }),
}));
