import { approach, pathAlong, smoothPath, smoothStep } from '@/shared/motion';

/** What the two waves have to express. */
export interface PitchWaveTarget {
  /** Null while no string is heard. */
  cents: number | null;
  isInTune: boolean;
  /** Height of the target's wave, 0 to 1. */
  targetLevel: number;
  /** Height of the player's wave, 0 to 1. */
  playerLevel: number;
}

/** Where the waves are on their way to a `PitchWaveTarget`. */
export interface PitchWaveMotion {
  targetLevel: number;
  playerLevel: number;
  /** Distance from the target pitch, -1 (flat) to 1 (sharp). */
  detune: number;
  /** Radians that the target's wave has travelled. */
  phase: number;
  /** Radians that the player's wave is ahead of it, -PI to PI. */
  lead: number;
  /** How far the lines of each bundle are apart; 0 is a single line. */
  spread: number;
}

/** Beyond this, a wave looks as far off as it can. */
const MAX_VISIBLE_CENTS = 50;
const TARGET_CYCLES = 2.6;
/** A sharp string makes shorter waves, a flat one longer waves. */
const DETUNE_CYCLES = 0.75;
const TRAVELS_PER_SECOND = 0.42;
/** Like two strings that beat against each other, the drift gets slower the closer they are. */
const MAX_DRIFTS_PER_SECOND = 0.55;
const RESTING_LEAD = 0.8 * Math.PI;
const SETTLE_SECONDS = 0.16;
const FUSE_SECONDS = 0.22;

function getDetune({ cents, isInTune }: PitchWaveTarget): number {
  if (cents === null || isInTune) return 0;
  const share = Math.max(-1, Math.min(1, cents / MAX_VISIBLE_CENTS));
  // The root keeps small differences visible.
  return Math.sign(share) * Math.sqrt(Math.abs(share));
}

/** The same angle between -PI and PI, from where the way to 0 is the shortest. */
function wrapAngle(angle: number): number {
  return angle - 2 * Math.PI * Math.round(angle / (2 * Math.PI));
}

/** The picture for a target without any movement, for the first frame and for reduced motion. */
export function getRestingMotion(target: PitchWaveTarget): PitchWaveMotion {
  const detune = getDetune(target);
  return {
    targetLevel: target.targetLevel,
    playerLevel: target.playerLevel,
    detune,
    phase: 0,
    lead: detune * RESTING_LEAD,
    spread: target.isInTune ? 0 : 1,
  };
}

/** Off pitch the player's wave keeps drifting past the target's; in tune it slides into place. */
export function advanceMotion(
  motion: PitchWaveMotion,
  target: PitchWaveTarget,
  deltaSeconds: number,
): PitchWaveMotion {
  const settle = (from: number, to: number) => approach(from, to, deltaSeconds, SETTLE_SECONDS);
  const detune = settle(motion.detune, getDetune(target));
  const drift = 2 * Math.PI * MAX_DRIFTS_PER_SECOND * detune * deltaSeconds;
  return {
    targetLevel: settle(motion.targetLevel, target.targetLevel),
    playerLevel: settle(motion.playerLevel, target.playerLevel),
    detune,
    phase: motion.phase + 2 * Math.PI * TRAVELS_PER_SECOND * deltaSeconds,
    lead: target.isInTune
      ? approach(motion.lead, 0, deltaSeconds, FUSE_SECONDS)
      : wrapAngle(motion.lead + drift),
    spread: approach(motion.spread, target.isInTune ? 0 : 1, deltaSeconds, FUSE_SECONDS),
  };
}

const STILL_LEVEL = 0.004;

export function isStill(motion: PitchWaveMotion, target: PitchWaveTarget): boolean {
  const isSilent = target.targetLevel === 0 && target.playerLevel === 0;
  return isSilent && motion.targetLevel < STILL_LEVEL && motion.playerLevel < STILL_LEVEL;
}

export interface WaveArea {
  width: number;
  height: number;
}

/** Shares of the height: together they keep the player's wave inside the area. */
const SWING = 0.27;
const DETUNE_RISE = 0.17;
const SEGMENTS = 56;
const LINE_PHASE_STEP = 0.32;
const LINE_SHRINK = 0.26;

interface Wave {
  level: number;
  cycles: number;
  phase: number;
  /** Share of the height that the middle of the wave lies above the line. */
  rise: number;
}

/** Tied down at both ends, like a string. The phase counts in the middle of the wave. */
function getOffset(height: number, { level, cycles, phase, rise }: Wave, progress: number): number {
  const swing = Math.sin(2 * Math.PI * cycles * (progress - 0.5) - phase);
  return height * Math.sin(Math.PI * progress) * (SWING * level * swing - rise);
}

function getWavePath({ width, height }: WaveArea, wave: Wave): string {
  const from = { x: 0, y: height / 2 };
  const to = { x: width, y: height / 2 };
  return pathAlong(from, to, (progress) => getOffset(height, wave, progress), SEGMENTS);
}

/** The lines of a bundle trail the first one; `line` is 0 for that. */
function bundle(line: number, spread: number) {
  return { shrink: 1 - LINE_SHRINK * line * spread, delay: LINE_PHASE_STEP * line * spread };
}

function getTargetWave(motion: PitchWaveMotion, line: number): Wave {
  const { shrink, delay } = bundle(line, motion.spread);
  return {
    level: motion.targetLevel * shrink,
    cycles: TARGET_CYCLES,
    phase: motion.phase - delay,
    rise: 0,
  };
}

export function getTargetPath(area: WaveArea, motion: PitchWaveMotion, line: number): string {
  return getWavePath(area, getTargetWave(motion, line));
}

/** Lies below the target's wave while the string is too low and above it while it is too high. */
export function getPlayerPath(area: WaveArea, motion: PitchWaveMotion, line: number): string {
  const { shrink, delay } = bundle(line, motion.spread);
  return getWavePath(area, {
    level: motion.playerLevel * shrink,
    cycles: TARGET_CYCLES + DETUNE_CYCLES * motion.detune,
    phase: motion.phase + motion.lead - delay,
    rise: DETUNE_RISE * motion.detune,
  });
}

const GLINT_SECONDS = 0.9;
/** Share of the line that each of the two lights covers. */
const GLINT_LENGTH = 0.16;
const GLINT_POINTS = 9;

/** Two lights that run along the line, from the middle to its ends, when the waves become one. */
export function getGlintPath(
  { width, height }: WaveArea,
  motion: PitchWaveMotion,
  elapsedSeconds: number,
): string {
  if (elapsedSeconds >= GLINT_SECONDS) return '';
  const wave = getTargetWave(motion, 0);
  const head = smoothStep(elapsedSeconds, 0, GLINT_SECONDS) * (0.5 + GLINT_LENGTH);
  const tail = Math.max(0, head - GLINT_LENGTH);
  const getSide = (side: -1 | 1) =>
    smoothPath(
      Array.from({ length: GLINT_POINTS }, (_, index) => {
        const distance = tail + ((Math.min(0.5, head) - tail) * index) / (GLINT_POINTS - 1);
        const progress = 0.5 + side * distance;
        return { x: width * progress, y: height / 2 + getOffset(height, wave, progress) };
      }),
    );
  return getSide(-1) + getSide(1);
}
