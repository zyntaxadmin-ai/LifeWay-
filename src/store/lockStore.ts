import { create } from 'zustand';

import { APP_RELOCK_MS, awayLongEnough, streakStillOpen } from '@/domain/lock';

type LockStoreState = {
  /** The whole app is covered by the lock screen. */
  appLocked: boolean;
  backgroundedAt: number | null;
  /** The Streak tab has been unlocked and not yet closed again. */
  streakOpen: boolean;
  /** When the user left the Streak tab. null while they are on it. */
  streakLeftAt: number | null;
  init: (locked: boolean) => void;
  unlockApp: () => void;
  appBackgrounded: (now: number) => void;
  appActive: (now: number, lockEnabled: boolean) => void;
  openStreak: () => void;
  enterStreak: (now: number) => void;
  leaveStreak: (now: number) => void;
};

export const useLockStore = create<LockStoreState>()((set, get) => ({
  appLocked: false,
  backgroundedAt: null,
  streakOpen: false,
  streakLeftAt: null,

  init: (locked) => set({ appLocked: locked, backgroundedAt: null, streakOpen: false, streakLeftAt: null }),
  unlockApp: () => set({ appLocked: false, backgroundedAt: null }),

  // Any trip to the background closes the Streak tab; the app lock waits 30 seconds.
  appBackgrounded: (now) => set({ backgroundedAt: now, streakOpen: false }),
  appActive: (now, lockEnabled) => {
    const { backgroundedAt, appLocked } = get();
    const relock = lockEnabled && backgroundedAt !== null && awayLongEnough(backgroundedAt, now, APP_RELOCK_MS);
    set({ appLocked: appLocked || relock, backgroundedAt: null });
  },

  openStreak: () => set({ streakOpen: true, streakLeftAt: null }),
  enterStreak: (now) => {
    const { streakOpen, streakLeftAt } = get();
    set({ streakOpen: streakStillOpen(streakOpen, streakLeftAt, now), streakLeftAt: null });
  },
  leaveStreak: (now) => set({ streakLeftAt: now }),
}));

/** Whether Streak data may be shown right now. Reads the clock, so call it while rendering. */
export function selectStreakOpen(state: LockStoreState): boolean {
  return streakStillOpen(state.streakOpen, state.streakLeftAt, Date.now());
}
