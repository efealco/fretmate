import {
  advanceMotion,
  getGlintPath,
  getPlayerPath,
  getRestingMotion,
  getTargetPath,
  isStill,
  type PitchWaveMotion,
  type PitchWaveTarget,
} from './pitchWaves';

const AREA = { width: 390, height: 90 };
const FRAME_SECONDS = 1 / 60;

const heard = (cents: number): PitchWaveTarget => ({
  cents,
  isInTune: Math.abs(cents) <= 5,
  targetLevel: 1,
  playerLevel: 0.8,
});
const silence: PitchWaveTarget = { cents: null, isInTune: false, targetLevel: 0, playerLevel: 0 };

function run(motion: PitchWaveMotion, target: PitchWaveTarget, seconds: number): PitchWaveMotion {
  let current = motion;
  for (let time = 0; time < seconds; time += FRAME_SECONDS) {
    current = advanceMotion(current, target, FRAME_SECONDS);
  }
  return current;
}

const getMeanY = (path: string) => {
  const heights = [...path.matchAll(/[\d.]+ (-?[\d.]+)/g)].map(([, y]) => Number(y));
  return heights.reduce((sum, y) => sum + y, 0) / heights.length;
};

describe('pitch waves', () => {
  it('drifts backwards when flat and forwards when sharp', () => {
    const start = { ...getRestingMotion(heard(0)), lead: 0 };
    expect(run(start, heard(-30), 0.4).lead).toBeLessThan(0);
    expect(run(start, heard(30), 0.4).lead).toBeGreaterThan(0);
  });

  it('drifts slower the closer the string is', () => {
    const start = getRestingMotion(heard(0));
    expect(run(start, heard(8), 0.4).lead).toBeLessThan(run(start, heard(40), 0.4).lead);
  });

  it('fuses into one line when in tune', () => {
    const drifting = run(getRestingMotion(heard(-40)), heard(-40), 2.3);
    const fused = run(drifting, { ...heard(2), playerLevel: 1 }, 4);
    expect(getPlayerPath(AREA, fused, 0)).toBe(getTargetPath(AREA, fused, 0));
    expect(getPlayerPath(AREA, fused, 2)).toBe(getTargetPath(AREA, fused, 0));
  });

  it('lies below the target when flat and above it when sharp', () => {
    const middleOf = (cents: number) =>
      getMeanY(getPlayerPath(AREA, { ...getRestingMotion(heard(cents)), playerLevel: 0 }, 0));
    expect(middleOf(-30)).toBeGreaterThan(AREA.height / 2);
    expect(middleOf(30)).toBeLessThan(AREA.height / 2);
  });

  it('comes to rest after the last sound', () => {
    const sounding = getRestingMotion(heard(20));
    expect(isStill(sounding, silence)).toBe(false);
    expect(isStill(run(sounding, silence, 2), silence)).toBe(true);
  });
});

describe('getGlintPath', () => {
  it('runs from the middle to the ends, then goes out', () => {
    const reachAt = (seconds: number) => {
      const path = getGlintPath(AREA, getRestingMotion(heard(0)), seconds);
      const xs = [...path.matchAll(/([\d.]+) -?[\d.]+/g)].map(([, x]) => Number(x));
      return Math.max(...xs) - AREA.width / 2;
    };
    expect(reachAt(0.1)).toBeLessThan(AREA.width / 8);
    expect(reachAt(0.7)).toBeGreaterThan(AREA.width / 3);
    expect(getGlintPath(AREA, getRestingMotion(heard(0)), 5)).toBe('');
  });
});
