import { create } from 'zustand';

import { timezoneOffsetMinutes, today, type DateString } from '@/domain/dates';

type UiState = {
  /** The day the screens treat as today, refreshed by useDayClock. */
  today: DateString;
  timezoneOffset: number;
  /** The day picked on the Routine tab. null follows today. */
  selectedDate: DateString | null;
  /** Goes up after every change to domain data, so screens read it again. */
  dataVersion: number;
  /** A short message to show once, or null. */
  notice: string | null;
  /** The review reminder was tapped; Routine opens the review sheet and clears it. */
  reviewRequested: boolean;
  requestReview: (requested: boolean) => void;
  /** The + button was pressed; Routine opens the new task sheet and clears it. */
  addTaskRequested: boolean;
  requestAddTask: (requested: boolean) => void;
  dataChanged: () => void;
  showNotice: (notice: string | null) => void;
  refreshClock: (now?: Date) => void;
  selectDate: (date: DateString) => void;
};

export const useUiStore = create<UiState>()((set, get) => ({
  today: today(),
  timezoneOffset: timezoneOffsetMinutes(),
  selectedDate: null,
  dataVersion: 0,
  notice: null,
  reviewRequested: false,
  requestReview: (requested) => set({ reviewRequested: requested }),
  addTaskRequested: false,
  requestAddTask: (requested) => set({ addTaskRequested: requested }),

  dataChanged: () => set((state) => ({ dataVersion: state.dataVersion + 1 })),
  showNotice: (notice) => set({ notice }),

  refreshClock: (now = new Date()) => {
    const nextToday = today(now);
    const nextOffset = timezoneOffsetMinutes(now);
    const state = get();
    if (nextToday !== state.today || nextOffset !== state.timezoneOffset) {
      set({ today: nextToday, timezoneOffset: nextOffset });
    }
  },

  selectDate: (date) => set({ selectedDate: date === get().today ? null : date }),
}));
