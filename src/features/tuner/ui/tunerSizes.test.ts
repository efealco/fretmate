import { getReadoutSizes } from './tunerSizes';

describe('getReadoutSizes', () => {
  it('leaves the height to the guitar on a small phone', () => {
    expect(getReadoutSizes('tabs', 400)).toEqual({ noteSize: 46, waveHeight: 40 });
  });

  it('grows with the screen up to a limit', () => {
    const phone = getReadoutSizes('tabs', 600);
    const tablet = getReadoutSizes('tabs', 870);
    expect(phone.noteSize).toBeGreaterThan(80);
    expect(tablet.noteSize).toBeGreaterThan(phone.noteSize);
    expect(getReadoutSizes('tabs', 2000)).toEqual(tablet);
  });
});
