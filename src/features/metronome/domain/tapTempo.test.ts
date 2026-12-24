import { addTap, getTappedTempo } from './tapTempo';

const NO_TAPS: readonly number[] = [];

function tapAt(...times: number[]) {
  return times.reduce(addTap, NO_TAPS);
}

describe('tap tempo', () => {
  it('needs two taps', () => {
    expect(getTappedTempo(tapAt())).toBeNull();
    expect(getTappedTempo(tapAt(1))).toBeNull();
    expect(getTappedTempo(tapAt(1, 1.5))).toBe(120);
  });

  it('averages uneven taps', () => {
    expect(getTappedTempo(tapAt(0, 0.45, 1.05, 1.5))).toBe(120);
  });

  it('forgets old taps so it can follow a new tempo', () => {
    const slowTaps = [0, 1, 2, 3];
    const fastTaps = [3.5, 4, 4.5, 5, 5.5, 6];

    expect(getTappedTempo(tapAt(...slowTaps, ...fastTaps))).toBe(120);
  });

  it('starts a new count after a pause', () => {
    expect(getTappedTempo(tapAt(0, 0.5, 1, 4))).toBeNull();
    expect(getTappedTempo(tapAt(0, 0.5, 1, 4, 5))).toBe(60);
  });

  it('stays within the playable range', () => {
    expect(getTappedTempo(tapAt(0, 0.05))).toBe(240);
    expect(getTappedTempo(tapAt(0, 1.9))).toBe(40);
  });
});
