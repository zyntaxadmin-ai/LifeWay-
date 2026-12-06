import {
  afterFailure,
  APP_RELOCK_MS,
  awayLongEnough,
  FRESH_LOCK_STATE,
  isValidPin,
  MAX_WAIT_MS,
  parseLockState,
  showsForgot,
  streakStillOpen,
  typeDigit,
  waitRemainingMs,
  waitSeconds,
  type LockState,
} from '../lock';

const fail = (state: LockState, times: number, now = 1_000): LockState => {
  let next = state;
  for (let index = 0; index < times; index += 1) next = afterFailure(next, now);
  return next;
};

describe('PIN rules', () => {
  it('accepts exactly four digits', () => {
    expect(isValidPin('1234')).toBe(true);
    expect(isValidPin('123')).toBe(false);
    expect(isValidPin('12345')).toBe(false);
    expect(isValidPin('12a4')).toBe(false);
    expect(isValidPin('')).toBe(false);
  });

  it('adds digits up to four and ignores anything else', () => {
    expect(typeDigit('', '7')).toBe('7');
    expect(typeDigit('123', '4')).toBe('1234');
    expect(typeDigit('1234', '5')).toBe('1234');
    expect(typeDigit('12', 'x')).toBe('12');
  });
});

describe('wrong attempts', () => {
  it('waits only after the fifth wrong PIN', () => {
    const four = fail(FRESH_LOCK_STATE, 4);
    expect(waitRemainingMs(four, 1_000)).toBe(0);
    const five = fail(FRESH_LOCK_STATE, 5);
    expect(waitRemainingMs(five, 1_000)).toBe(30_000);
  });

  it('doubles the wait with each further round', () => {
    expect(waitRemainingMs(fail(FRESH_LOCK_STATE, 10), 1_000)).toBe(60_000);
    expect(waitRemainingMs(fail(FRESH_LOCK_STATE, 15), 1_000)).toBe(120_000);
    expect(waitRemainingMs(fail(FRESH_LOCK_STATE, 20), 1_000)).toBe(240_000);
  });

  it('caps the wait', () => {
    expect(waitRemainingMs(fail(FRESH_LOCK_STATE, 200), 1_000)).toBe(MAX_WAIT_MS);
  });

  it('counts the wait down and ends it', () => {
    const state = fail(FRESH_LOCK_STATE, 5);
    expect(waitRemainingMs(state, 11_000)).toBe(20_000);
    expect(waitRemainingMs(state, 31_000)).toBe(0);
    expect(waitRemainingMs(state, 99_000)).toBe(0);
    expect(waitSeconds(20_001)).toBe(21);
  });

  it('shows Forgot PIN from the third wrong PIN', () => {
    expect(showsForgot(fail(FRESH_LOCK_STATE, 2))).toBe(false);
    expect(showsForgot(fail(FRESH_LOCK_STATE, 3))).toBe(true);
  });

  it('reads stored state and ignores damaged text', () => {
    const state = fail(FRESH_LOCK_STATE, 5);
    expect(parseLockState(JSON.stringify(state))).toEqual(state);
    expect(parseLockState(null)).toEqual(FRESH_LOCK_STATE);
    expect(parseLockState('not json')).toEqual(FRESH_LOCK_STATE);
    expect(parseLockState('{"failures":-1,"lockedUntil":3}')).toEqual(FRESH_LOCK_STATE);
    expect(parseLockState('{"failures":2}')).toEqual(FRESH_LOCK_STATE);
  });
});

describe('relocking', () => {
  it('locks after more than the limit away', () => {
    expect(awayLongEnough(1_000, 1_000 + APP_RELOCK_MS, APP_RELOCK_MS)).toBe(false);
    expect(awayLongEnough(1_000, 1_001 + APP_RELOCK_MS, APP_RELOCK_MS)).toBe(true);
  });

  it('locks when no time was recorded or the clock went back', () => {
    expect(awayLongEnough(null, 5, APP_RELOCK_MS)).toBe(true);
    expect(awayLongEnough(9_000, 5, APP_RELOCK_MS)).toBe(true);
  });
});

describe('Streak tab lock', () => {
  it('stays open while the user is on the tab or away for a minute or less', () => {
    expect(streakStillOpen(true, null, 5_000)).toBe(true);
    expect(streakStillOpen(true, 1_000, 61_000)).toBe(true);
  });

  it('closes after more than a minute away, and when it was never opened', () => {
    expect(streakStillOpen(true, 1_000, 61_001)).toBe(false);
    expect(streakStillOpen(false, null, 5_000)).toBe(false);
  });
});
