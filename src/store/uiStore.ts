import { create } from 'zustand';

import { timezoneOffsetMinutes, today, type DateString } from '@/domain/dates';

type UiState = {
  /** The day the screens treat as today, refreshed by useDayClock. */
  today: DateString;
  timezoneOffset: number;
  /** The day picked on the Routine tab. null follows today. */
  selectedDate: DateString | null;
  refreshClock: (now?: Date) => void;
  selectDate: (date: DateString) => void;
};

export const useUiStore = create<UiState>()((set, get) => ({
  today: today(),
  timezoneOffset: timezoneOffsetMinutes(),
  selectedDate: null,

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
