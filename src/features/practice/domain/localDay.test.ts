import { addDays, startOfNextLocalDay, toLocalDay, weekOf } from './localDay';
import { hours, inTimeZone } from './testing';

describe('toLocalDay', () => {
  it.each([
    ['Europe/Istanbul', '2026-03-10'],
    ['UTC', '2026-03-09'],
    ['America/Los_Angeles', '2026-03-09'],
    ['Pacific/Kiritimati', '2026-03-10'],
  ])('uses the calendar of %s', (timeZone, expectedDay) => {
    inTimeZone(timeZone, () => {
      expect(toLocalDay(Date.parse('2026-03-09T22:30:00Z'))).toBe(expectedDay);
    });
  });
});

describe('startOfNextLocalDay', () => {
  it.each([
    ['24 hours on a normal day', 'America/New_York', 2026, 5, 10, 24],
    ['23 hours when clocks go forward', 'America/New_York', 2026, 2, 8, 23],
    ['25 hours when clocks go back', 'America/New_York', 2026, 10, 1, 25],
  ])('is %s', (_name, timeZone, year, month, date, expectedHours) => {
    inTimeZone(timeZone, () => {
      const midnight = new Date(year, month, date).getTime();
      expect(startOfNextLocalDay(midnight) - midnight).toBe(hours(expectedHours));
    });
  });

  it('starts at 01:00 where daylight saving time skips midnight', () => {
    inTimeZone('America/Santiago', () => {
      const eveningBefore = new Date(2026, 8, 5, 23, 30).getTime();
      const nextDay = startOfNextLocalDay(eveningBefore);
      expect(nextDay - eveningBefore).toBe(hours(0.5));
      expect(toLocalDay(nextDay)).toBe('2026-09-06');
    });
  });
});

describe('addDays', () => {
  it.each([
    ['2026-12-31', 1, '2027-01-01'],
    ['2028-03-01', -1, '2028-02-29'],
    ['2026-03-07', 2, '2026-03-09'],
  ])('moves %s by %i', (day, count, expectedDay) => {
    inTimeZone('America/New_York', () => expect(addDays(day, count)).toBe(expectedDay));
  });
});

describe('weekOf', () => {
  const week = [
    '2026-12-28',
    '2026-12-29',
    '2026-12-30',
    '2026-12-31',
    '2027-01-01',
    '2027-01-02',
    '2027-01-03',
  ];

  it.each(['2026-12-28', '2026-12-31', '2027-01-03'])('runs Monday to Sunday around %s', (day) => {
    expect(weekOf(day)).toEqual(week);
  });
});
