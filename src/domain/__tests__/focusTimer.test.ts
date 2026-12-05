import { elapsedSeconds, formatCountdown, isFinished, parseTimer, pauseTimer, remainingMs, resumeTimer, startTimer } from '../focusTimer';

const timer = startTimer({ id: 's', taskId: 't', title: 'Read', occurrenceDate: '2026-12-04', minutes: 25, now: 1_000 });
const MINUTE = 60_000;

describe('focus timer', () => {
  it('takes time left from the end timestamp', () => {
    expect(remainingMs(timer, 1_000 + 10 * MINUTE)).toBe(15 * MINUTE);
    expect(isFinished(timer, 1_000 + 60 * MINUTE)).toBe(true);
    expect(elapsedSeconds(timer, 1_000 + 60 * MINUTE)).toBe(25 * 60);
  });

  it('holds time while paused', () => {
    const paused = pauseTimer(timer, 1_000 + 5 * MINUTE);
    expect(remainingMs(paused, 1_000 + 500 * MINUTE)).toBe(20 * MINUTE);
    const resumed = resumeTimer(paused, 1_000 + 500 * MINUTE);
    expect(remainingMs(resumed, 1_000 + 501 * MINUTE)).toBe(19 * MINUTE);
    expect(elapsedSeconds(resumed, 1_000 + 501 * MINUTE)).toBe(6 * 60);
  });

  it('never gains time when the clock moves back', () => {
    expect(remainingMs(timer, 0)).toBe(25 * MINUTE);
  });

  it('survives storage and rejects damaged text', () => {
    expect(parseTimer(JSON.stringify(timer))).toEqual(timer);
    expect(parseTimer('{"id":1}')).toBeNull();
    expect(parseTimer('nope')).toBeNull();
  });

  it('formats the countdown', () => {
    expect(formatCountdown(25 * MINUTE)).toBe('25:00');
    expect(formatCountdown(61 * MINUTE + 5_000)).toBe('1:01:05');
    expect(formatCountdown(500)).toBe('0:01');
    expect(formatCountdown(0)).toBe('0:00');
  });
});
