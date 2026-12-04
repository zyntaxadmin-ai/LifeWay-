import {
  addDaysTo,
  addMonthsTo,
  datesInRange,
  daysBetween,
  formatFullDate,
  formatMonthTitle,
  formatTime,
  isDateString,
  isTimeString,
  lastDates,
  monthGrid,
  msUntilNextMidnight,
  nextFullHour,
  parseDate,
  timezoneOffsetMinutes,
  toDateString,
  today,
  weekDates,
  weekdayIndex,
  weekdayInitials,
  weekStartOf,
} from '../dates';

describe('local calendar dates', () => {
  it('uses the local day just before and after midnight', () => {
    expect(today(new Date(2026, 11, 4, 23, 59, 59))).toBe('2026-12-04');
    expect(today(new Date(2026, 11, 5, 0, 0, 0))).toBe('2026-12-05');
  });

  it('reads the clock on every call', () => {
    jest.useFakeTimers({ now: new Date(2026, 11, 4, 12) });
    expect(today()).toBe('2026-12-04');
    jest.setSystemTime(new Date(2026, 11, 5, 12));
    expect(today()).toBe('2026-12-05');
    jest.useRealTimers();
  });

  it('round trips through parseDate', () => {
    expect(toDateString(parseDate('2028-02-29'))).toBe('2028-02-29');
  });

  it('rejects dates that do not exist', () => {
    expect(isDateString('2026-02-29')).toBe(false);
    expect(isDateString('2026-13-01')).toBe(false);
    expect(isDateString('4 December')).toBe(false);
    expect(isDateString(20261204)).toBe(false);
    expect(() => parseDate('2026-04-31')).toThrow(RangeError);
  });

  it('checks times of day', () => {
    expect(isTimeString('00:00')).toBe(true);
    expect(isTimeString('23:59')).toBe(true);
    expect(isTimeString('24:00')).toBe(false);
    expect(isTimeString('7:00')).toBe(false);
  });
});

describe('calendar day arithmetic', () => {
  it('crosses month, year and leap day boundaries', () => {
    expect(addDaysTo('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDaysTo('2028-02-28', 1)).toBe('2028-02-29');
    expect(addDaysTo('2026-03-01', -1)).toBe('2026-02-28');
  });

  // US daylight saving: 8 March 2026 has 23 hours and 1 November 2026 has 25.
  it('counts one day across daylight saving changes', () => {
    expect(daysBetween('2026-03-07', '2026-03-09')).toBe(2);
    expect(daysBetween('2026-10-31', '2026-11-02')).toBe(2);
    expect(addDaysTo('2026-03-07', 1)).toBe('2026-03-08');
    expect(addDaysTo('2026-11-01', 1)).toBe('2026-11-02');
  });

  it('has no double or missing days over two years', () => {
    const dates = datesInRange('2026-01-01', '2027-12-31');
    expect(dates).toHaveLength(730);
    expect(new Set(dates).size).toBe(730);
  });

  it('is negative when the end is earlier', () => {
    expect(daysBetween('2026-12-05', '2026-12-04')).toBe(-1);
    expect(datesInRange('2026-12-05', '2026-12-04')).toEqual([]);
  });

  it('lists the last dates oldest first', () => {
    expect(lastDates('2026-12-02', 4)).toEqual([
      '2026-11-29',
      '2026-11-30',
      '2026-12-01',
      '2026-12-02',
    ]);
  });
});

describe('weeks and months', () => {
  it('numbers weekdays from Monday', () => {
    expect(weekdayIndex('2026-11-30')).toBe(0);
    expect(weekdayIndex('2026-12-04')).toBe(4);
    expect(weekdayIndex('2026-12-06')).toBe(6);
  });

  it('follows the week start setting', () => {
    expect(weekStartOf('2026-12-04', 'mon')).toBe('2026-11-30');
    expect(weekStartOf('2026-12-04', 'sun')).toBe('2026-11-29');
    expect(weekStartOf('2026-12-04', 'sat')).toBe('2026-11-28');
    expect(weekStartOf('2026-12-05', 'sat')).toBe('2026-12-05');
    expect(weekStartOf('2026-12-06', 'sun')).toBe('2026-12-06');
  });

  it('returns seven days from the week start', () => {
    const week = weekDates('2026-12-04', 'sun');
    expect(week).toHaveLength(7);
    expect(week[0]).toBe('2026-11-29');
    expect(week[6]).toBe('2026-12-05');
  });

  it('orders weekday initials', () => {
    expect(weekdayInitials('mon').join('')).toBe('MTWTFSS');
    expect(weekdayInitials('sun').join('')).toBe('SMTWTFS');
    expect(weekdayInitials('sat').join('')).toBe('SSMTWTF');
  });

  it('builds a month grid padded to whole weeks', () => {
    const grid = monthGrid('2026-12', 'mon');
    expect(grid.every((week) => week.length === 7)).toBe(true);
    expect(grid[0]?.[0]).toBeNull();
    expect(grid[0]?.[1]).toBe('2026-12-01');
    expect(grid.flat().filter(Boolean)).toHaveLength(31);
  });

  it('adds months across years', () => {
    expect(addMonthsTo('2026-12', 1)).toBe('2027-01');
    expect(addMonthsTo('2026-01', -1)).toBe('2025-12');
  });
});

describe('formatting and clock', () => {
  it('formats titles', () => {
    expect(formatFullDate('2026-12-04')).toBe('Friday, 4 December');
    expect(formatMonthTitle('2026-12')).toBe('December 2026');
  });

  it('formats times in both styles', () => {
    expect(formatTime('00:05', '12')).toBe('12:05 AM');
    expect(formatTime('12:00', '12')).toBe('12:00 PM');
    expect(formatTime('21:30', '12')).toBe('9:30 PM');
    expect(formatTime('21:30', '24')).toBe('21:30');
    expect(() => formatTime('25:00', '24')).toThrow(RangeError);
  });

  it('finds the next full hour', () => {
    expect(nextFullHour(new Date(2026, 11, 4, 16, 26))).toBe('17:00');
    expect(nextFullHour(new Date(2026, 11, 4, 23, 10))).toBe('00:00');
  });

  it('measures the time to the next local midnight', () => {
    expect(msUntilNextMidnight(new Date(2026, 11, 4, 23, 59, 0))).toBe(60_000);
    const dayStart = new Date(2026, 11, 4, 0, 0, 0);
    expect(msUntilNextMidnight(dayStart)).toBe(
      new Date(2026, 11, 5, 0, 0, 0).getTime() - dayStart.getTime(),
    );
  });

  it('reports minutes east of UTC', () => {
    const now = new Date(2026, 6, 1);
    expect(timezoneOffsetMinutes(now) + now.getTimezoneOffset()).toBe(0);
  });
});
