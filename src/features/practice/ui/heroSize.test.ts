import { getRingSize } from './heroSize';

const HEIGHT_BELOW_RING = 220;

describe('ring size', () => {
  it('leaves room for the controls on a phone', () => {
    const size = getRingSize({ width: 390, height: 751 }, 'tabs', HEIGHT_BELOW_RING);
    expect(size).toBeGreaterThan(280);
    expect(size + HEIGHT_BELOW_RING).toBeLessThan(751 - 150);
  });

  it('never grows wider than a narrow screen', () => {
    expect(getRingSize({ width: 320, height: 900 }, 'tabs', HEIGHT_BELOW_RING)).toBeLessThan(320);
  });

  it('stays readable in a very low window', () => {
    expect(getRingSize({ width: 1180, height: 300 }, 'sidebar', HEIGHT_BELOW_RING)).toBe(184);
  });
});
