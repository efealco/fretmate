import { getTurn, grabDial, toDialAngle, turnDial, type DialOffset } from './dialTurn';
import { MAX_TEMPO, MIN_TEMPO } from './tempo';

const RADIUS = 100;

function at(degrees: number, distance = RADIUS): DialOffset {
  const radians = (degrees * Math.PI) / 180;
  return { x: distance * Math.sin(radians), y: -distance * Math.cos(radians) };
}

/** Tempo after grabbing the dial at the first angle and passing the others. */
function drag(tempo: number, [start = 0, ...angles]: readonly number[]): number {
  const grabbed = grabDial(tempo, at(start), RADIUS);
  return angles.reduce((state, angle) => turnDial(state, at(angle), RADIUS), grabbed).tempo;
}

describe('toDialAngle', () => {
  it.each([
    [60, 180],
    [90, 270],
    [120, 0],
    [150, 90],
    [240, 0],
  ])('places %d BPM at %d degrees', (tempo, angle) => {
    expect(toDialAngle(tempo)).toBe(angle);
  });
});

describe('getTurn', () => {
  it.each([
    [10, 40, 30],
    [40, 10, -30],
    [350, 10, 20],
    [10, 350, -20],
    [-170, 170, -20],
  ])('goes from %d to %d degrees by %d', (from, to, turn) => {
    expect(getTurn(from, to)).toBeCloseTo(turn);
  });
});

describe('dragging the dial', () => {
  it.each([0, 77, 180, 301])('does not jump when grabbed at %d degrees', (angle) => {
    expect(drag(100, [angle])).toBe(100);
    expect(drag(100, [angle, angle + 3])).toBeCloseTo(101);
  });

  it('carries on across the top in both directions', () => {
    expect(drag(118, [345, 0, 15])).toBeCloseTo(128);
    expect(drag(128, [15, 0, 345])).toBeCloseTo(118);
  });

  it('covers 120 BPM in one full turn', () => {
    expect(drag(60, [0, 90, 180, 270, 360])).toBeCloseTo(180);
  });

  it('stops at both ends and follows at once on the way back', () => {
    expect(drag(230, [0, 90])).toBe(MAX_TEMPO);
    expect(drag(230, [0, 90, 60])).toBeCloseTo(MAX_TEMPO - 10);
    expect(drag(50, [90, 0])).toBe(MIN_TEMPO);
    expect(drag(50, [90, 0, 30])).toBeCloseTo(MIN_TEMPO + 10);
  });

  it('ignores the way through the centre', () => {
    const grabbed = grabDial(100, at(90), RADIUS);
    const inCentre = turnDial(grabbed, at(200, 5), RADIUS);
    const onOtherSide = turnDial(inCentre, at(270), RADIUS);

    expect(onOtherSide.tempo).toBe(100);
    expect(turnDial(onOtherSide, at(300), RADIUS).tempo).toBeCloseTo(110);
  });
});
