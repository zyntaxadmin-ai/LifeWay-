import { isStale, moveItem, parseUrge, skipBreathing, startUrge, toggleChecked, urgeView } from '../urge';

describe('urge session', () => {
  const session = startUrge(1000);

  it('breathes four seconds in and six out for a minute', () => {
    expect(urgeView(session, 1000)).toMatchObject({ step: 'breathe', breath: 'in', remainingMs: 60_000 });
    expect(urgeView(session, 6000)).toMatchObject({ breath: 'out', breathRemainingMs: 5000 });
    expect(urgeView(session, 11_000)).toMatchObject({ breath: 'in' });
  });
  it('then waits ten minutes and ends', () => {
    expect(urgeView(session, 61_000)).toEqual({ step: 'wait', remainingMs: 600_000 });
    expect(urgeView(session, 661_000)).toEqual({ step: 'over', remainingMs: 0 });
  });
  it('can skip the breathing', () => {
    expect(urgeView(skipBreathing(session, 5000), 5000)).toEqual({ step: 'wait', remainingMs: 600_000 });
  });
  it('ignores a clock set backwards, goes stale and survives storage', () => {
    expect(urgeView(session, 0)).toMatchObject({ remainingMs: 60_000 });
    expect(isStale(session, 700_000)).toBe(false);
    expect(isStale(session, 5_000_000)).toBe(true);
    const ticked = toggleChecked(session, 'a');
    expect(parseUrge(JSON.stringify(ticked))).toEqual(ticked);
    expect(parseUrge('{"startedAt":1}')).toBeNull();
  });
  it('moves list items within bounds', () => {
    expect(moveItem(['a', 'b', 'c'], 'c', -1)).toEqual(['a', 'c', 'b']);
    expect(moveItem(['a', 'b'], 'a', -1)).toEqual(['a', 'b']);
  });
});
