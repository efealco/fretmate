import { beatPath, getBeatAngle, plectrumPath, scalePath, trailPaths } from './dialGeometry';

const RING = { outerRadius: 100, length: 10 };

const countTicks = (path: string) => path.split('M').length - 1;
const readStart = (path: string) => /^M(\S+) ([^A-Z]+)/.exec(path)?.slice(1).map(Number);

describe('beats', () => {
  it('puts the first beat at the top and the others clockwise', () => {
    expect([0, 1, 2, 3].map((index) => getBeatAngle(index, 4))).toEqual([0, 90, 180, 270]);
  });

  it('leaves a gap between neighbours', () => {
    const [x = 0, y = 0] = readStart(beatPath(1, 2, { radius: 100, thickness: 0 })) ?? [];

    expect(x).toBeCloseTo(100 * Math.cos((4.5 * Math.PI) / 180), 1);
    expect(y).toBeCloseTo(100 * Math.sin((4.5 * Math.PI) / 180), 1);
  });
});

describe('ticks', () => {
  it('has one tick per BPM of a turn', () => {
    expect(countTicks(scalePath(RING))).toBe(120);
  });

  it('starts the trail at the slowest tempo', () => {
    expect(trailPaths(40, 4, RING).map(countTicks)).toEqual([1, 0, 0, 0]);
    expect(trailPaths(100, 4, RING).map(countTicks)).toEqual([30, 30, 1, 0]);
  });

  it('never covers a tick twice', () => {
    expect(trailPaths(240, 4, RING).map(countTicks)).toEqual([30, 30, 30, 30]);
  });
});

describe('plectrumPath', () => {
  it.each([
    [120, 0, -66],
    [150, 66, 0],
    [60, 0, 66],
  ])('points at the centre at %d BPM', (tempo, x, y) => {
    const [tipX, tipY] = readStart(plectrumPath(tempo, 100, 50)) ?? [];

    expect(tipX).toBeCloseTo(x);
    expect(tipY).toBeCloseTo(y);
  });
});
