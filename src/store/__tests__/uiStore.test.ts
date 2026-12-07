import { useUiStore } from '../uiStore';

const set = (now: Date) => useUiStore.getState().refreshClock(now);
const state = () => useUiStore.getState();

describe('the day clock', () => {
  beforeEach(() => {
    useUiStore.setState({ today: '2026-12-06', timezoneOffset: 360, selectedDate: null });
  });

  it('moves to the next day at local midnight', () => {
    set(new Date(2026, 11, 6, 23, 59, 59));
    expect(state().today).toBe('2026-12-06');
    set(new Date(2026, 11, 7, 0, 0, 0));
    expect(state().today).toBe('2026-12-07');
  });

  it('leaves the selected day alone, and null keeps following today', () => {
    useUiStore.setState({ selectedDate: '2026-12-03' });
    set(new Date(2026, 11, 8, 9, 0));
    expect(state().selectedDate).toBe('2026-12-03');
    useUiStore.setState({ selectedDate: null });
    set(new Date(2026, 11, 9, 9, 0));
    expect(state().selectedDate).toBeNull();
    expect(state().today).toBe('2026-12-09');
  });

  it('follows a device date set backward without touching anything else', () => {
    set(new Date(2026, 11, 3, 9, 0));
    expect(state().today).toBe('2026-12-03');
  });

  it('records a changed timezone offset even when the day is the same', () => {
    const now = new Date(2026, 11, 6, 12, 0);
    set(now);
    const offset = state().timezoneOffset;
    useUiStore.setState({ timezoneOffset: offset + 60 });
    set(now);
    expect(state().timezoneOffset).toBe(offset);
    expect(state().today).toBe('2026-12-06');
  });
});
