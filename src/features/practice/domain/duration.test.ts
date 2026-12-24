import { formatClock, toHoursAndMinutes, toWholeMinutes } from './duration';
import { hours, minutes } from './testing';

describe('toWholeMinutes', () => {
  it('does not count a minute before it is complete', () => {
    expect(toWholeMinutes(minutes(2) - 1)).toBe(1);
    expect(toWholeMinutes(minutes(2))).toBe(2);
  });
});

describe('toHoursAndMinutes', () => {
  it.each([
    [0, { hours: 0, minutes: 0 }],
    [minutes(59), { hours: 0, minutes: 59 }],
    [minutes(60), { hours: 1, minutes: 0 }],
    [minutes(135), { hours: 2, minutes: 15 }],
  ])('splits %i ms', (durationMs, expected) => {
    expect(toHoursAndMinutes(durationMs)).toEqual(expected);
  });
});

describe('formatClock', () => {
  it.each([
    [0, '00:00'],
    [999, '00:00'],
    [minutes(4) + 9_000, '04:09'],
    [hours(1) - 1, '59:59'],
    [hours(1) + minutes(4) + 9_000, '1:04:09'],
    [hours(11), '11:00:00'],
  ])('shows %i ms as %s', (durationMs, expected) => {
    expect(formatClock(durationMs)).toBe(expected);
  });
});
