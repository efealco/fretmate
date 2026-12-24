import { getRibbonPath } from './stringRibbon';

const ribbon = { from: { x: 0, y: 0 }, to: { x: 0, y: 100 }, widthFrom: 2, widthTo: 6 };

const getPoints = (path: string) =>
  [...path.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map(([, x, y]) => ({ x: Number(x), y: Number(y) }));
const getWidthAt = (path: string, y: number) => {
  const xs = getPoints(path)
    .filter((point) => Math.abs(point.y - y) < 0.01)
    .map(({ x }) => x);
  return Math.max(...xs) - Math.min(...xs);
};

describe('getRibbonPath', () => {
  it('grows from one width to the other', () => {
    const path = getRibbonPath(ribbon, 0, 0);
    expect(getWidthAt(path, 0)).toBeCloseTo(2);
    expect(getWidthAt(path, 100)).toBeCloseTo(6);
  });

  it('bends as a whole, or spreads to both sides', () => {
    expect(getWidthAt(getRibbonPath(ribbon, 8, 8), 50)).toBeCloseTo(4);
    expect(getWidthAt(getRibbonPath(ribbon, -8, 8), 50)).toBeCloseTo(20);
  });

  it('stays fixed at both ends', () => {
    expect(getWidthAt(getRibbonPath(ribbon, -8, 8), 0)).toBeCloseTo(2);
    expect(getWidthAt(getRibbonPath(ribbon, -8, 8), 100)).toBeCloseTo(6);
  });
});
