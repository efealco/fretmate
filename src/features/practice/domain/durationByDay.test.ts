import { durationOn, splitByDay, sumByDay, totalDuration } from './durationByDay';
import { hours, inTimeZone, minutes } from './testing';

const localTime = (...parts: [number, number, number, number, number]) =>
  new Date(...parts).getTime();

describe('splitByDay', () => {
  it('keeps a span within one day whole', () => {
    const startedAt = localTime(2026, 4, 4, 18, 0);
    const span = { startedAt, endedAt: startedAt + minutes(25) };
    expect(splitByDay(span)).toEqual({ '2026-05-04': minutes(25) });
  });

  it('divides a span at midnight', () => {
    const span = {
      startedAt: localTime(2026, 4, 4, 23, 50),
      endedAt: localTime(2026, 4, 5, 0, 20),
    };
    expect(splitByDay(span)).toEqual({ '2026-05-04': minutes(10), '2026-05-05': minutes(20) });
  });

  it('gives nothing to a day that starts as the span ends', () => {
    const span = { startedAt: localTime(2026, 4, 4, 23, 50), endedAt: localTime(2026, 4, 5, 0, 0) };
    expect(splitByDay(span)).toEqual({ '2026-05-04': minutes(10) });
  });

  it.each([
    ['forward', 2, 8, '2026-03-08', 23],
    ['back', 10, 1, '2026-11-01', 25],
  ])('counts real time when clocks go %s', (_direction, month, date, day, expectedHours) => {
    inTimeZone('America/New_York', () => {
      const durations = splitByDay({
        startedAt: localTime(2026, month, date - 1, 23, 0),
        endedAt: localTime(2026, month, date + 1, 1, 0),
      });
      expect(durationOn(day, durations)).toBe(hours(expectedHours));
      expect(totalDuration(durations)).toBe(hours(expectedHours + 2));
    });
  });

  it('is empty for an empty span', () => {
    expect(splitByDay({ startedAt: 5, endedAt: 5 })).toEqual({});
  });
});

describe('sumByDay', () => {
  it('adds up each day separately', () => {
    const totals = sumByDay([
      { '2026-05-04': minutes(10) },
      { '2026-05-04': minutes(5), '2026-05-05': minutes(20) },
    ]);
    expect(totals).toEqual({ '2026-05-04': minutes(15), '2026-05-05': minutes(20) });
  });
});
