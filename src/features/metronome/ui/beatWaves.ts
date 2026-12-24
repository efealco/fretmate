import { pluckEnvelope, smoothStep, type PluckTiming } from '@/shared/motion';

/** Round strings around the dial. A beat plucks the innermost one and runs outwards from there. */

export interface BeatWave {
  /** When the beat sounded, on the frame clock. */
  readonly startedAt: number;
  readonly isAccented: boolean;
  /** Where on the dial the beat sits, in degrees clockwise from the top. */
  readonly angle: number;
}

export interface StringFieldShape {
  /** Of the dial that the strings surround. */
  readonly dialRadius: number;
  /** From the centre to where the field is cut off; the strings thin out before they get there. */
  readonly top: number;
  readonly bottom: number;
  /** The same on the left and right. */
  readonly side: number;
}

interface StringFieldPaths {
  /** Every string, at rest or set off by a regular beat. */
  readonly strings: string;
  /** What an accent lights up on top of that. */
  readonly accents: string;
}

interface WaveStyle {
  /** All lengths are shares of the dial radius. */
  readonly swing: number;
  readonly push: number;
  readonly thickness: number;
  /** What is left of the wave at the outermost string. */
  readonly reach: number;
  /** How much of the wave arrives on the side opposite to the beat. */
  readonly spread: number;
}

const REGULAR_WAVE: WaveStyle = {
  swing: 0.032,
  push: 0.026,
  thickness: 0.016,
  reach: 0.25,
  spread: 0.12,
};
const ACCENTED_WAVE: WaveStyle = {
  swing: 0.042,
  push: 0.04,
  thickness: 0.02,
  reach: 0.6,
  spread: 1,
};

/** Distances from the edge of the dial, in shares of its radius. */
const STRING_DISTANCES = [0.055, 0.12, 0.195, 0.28, 0.375, 0.48, 0.595];
/** Radius that holds every string at its greatest swing, in shares of the dial radius. */
export const FIELD_REACH = 1.7;

const REST_THICKNESS = 0.55;
const EDGE_FADE = 34;

const SECONDS_PER_STRING = 0.05;
const SWINGS_PER_SECOND = 7;
const LOBES = 12;
const RING: PluckTiming = { attackSeconds: 0.04, ringSeconds: 0.95 };
export const WAVE_SECONDS =
  STRING_DISTANCES.length * SECONDS_PER_STRING + RING.attackSeconds + RING.ringSeconds;

const DIRECTIONS = Array.from({ length: 96 }, (_, index) => {
  const angle = (index / 96) * 2 * Math.PI;
  return { angle, x: Math.sin(angle), y: -Math.cos(angle), lobe: Math.cos(LOBES * angle) };
});

/** Strength of a wave at one string, by direction. */
interface StringWave {
  readonly strength: number;
  readonly swing: number;
  readonly style: WaveStyle;
  readonly isAccented: boolean;
  readonly beatAngle: number;
}

function readStringWave(wave: BeatWave, stringIndex: number, seconds: number): StringWave {
  const style = wave.isAccented ? ACCENTED_WAVE : REGULAR_WAVE;
  const elapsed = seconds - wave.startedAt - stringIndex * SECONDS_PER_STRING;
  const remaining = Math.pow(style.reach, stringIndex / (STRING_DISTANCES.length - 1));
  return {
    strength: pluckEnvelope(elapsed, RING) * remaining,
    swing: Math.cos(2 * Math.PI * SWINGS_PER_SECOND * elapsed),
    style,
    isAccented: wave.isAccented,
    beatAngle: (wave.angle * Math.PI) / 180,
  };
}

function getSpread({ style, beatAngle }: StringWave, angle: number): number {
  const closeness = (1 + Math.cos(angle - beatAngle)) / 2;
  return style.spread + (1 - style.spread) * closeness * closeness * closeness;
}

/** Two decimals are plenty on a screen, and rounding is far cheaper than `toFixed`. */
function round(value: number): number {
  return Math.round(value * 100) / 100;
}

/** A closed curve through the middle of each pair of neighbours. */
function closedPath(radii: readonly number[]): string {
  const points = DIRECTIONS.map(({ x, y }, index) => {
    const radius = radii[index] ?? 0;
    return { x: x * radius, y: y * radius };
  });
  const middles = points.map((point, index) => {
    const next = points[(index + 1) % points.length] ?? point;
    return `${round((point.x + next.x) / 2)} ${round((point.y + next.y) / 2)}`;
  });
  const curves = points.map(({ x, y }, index) => `Q${round(x)} ${round(y)} ${middles[index]}`);
  return `M${middles.at(-1)}${curves.join('')}Z`;
}

/** A line whose thickness may differ all the way round: to be filled with the even-odd rule. */
function bandPath(radii: readonly number[], thicknesses: readonly number[]): string {
  const side = (sign: 1 | -1) =>
    radii.map((radius, index) => radius + (sign * (thicknesses[index] ?? 0)) / 2);
  return closedPath(side(1)) + closedPath(side(-1));
}

export function stringFieldPaths(
  { dialRadius, top, bottom, side }: StringFieldShape,
  waves: readonly BeatWave[],
  seconds: number,
): StringFieldPaths {
  let strings = '';
  let accents = '';

  STRING_DISTANCES.forEach((distance, stringIndex) => {
    const restRadius = dialRadius * (1 + distance);
    const stringWaves = waves
      .map((wave) => readStringWave(wave, stringIndex, seconds))
      .filter(({ strength }) => strength > 0.01);
    const radii: number[] = [];
    const thicknesses: number[] = [];
    const accentThicknesses: number[] = [];

    for (const { angle, x, y, lobe } of DIRECTIONS) {
      let radius = restRadius;
      let thickness = REST_THICKNESS;
      let accentThickness = 0;
      for (const wave of stringWaves) {
        const strength = wave.strength * getSpread(wave, angle) * dialRadius;
        radius += strength * (wave.style.push + wave.style.swing * wave.swing * lobe);
        if (wave.isAccented) accentThickness += strength * wave.style.thickness;
        else thickness += strength * wave.style.thickness;
      }
      const height = y * restRadius;
      const visibility =
        smoothStep(top + height, 0, EDGE_FADE) *
        smoothStep(bottom - height, 0, EDGE_FADE) *
        smoothStep(side - Math.abs(x * restRadius), 0, EDGE_FADE);
      radii.push(radius);
      thicknesses.push(thickness * visibility);
      accentThicknesses.push(accentThickness * visibility);
    }

    strings += bandPath(radii, thicknesses);
    if (stringWaves.some(({ isAccented }) => isAccented)) {
      accents += bandPath(radii, accentThicknesses);
    }
  });

  return { strings, accents };
}
