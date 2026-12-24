import { downsample, signalLevel } from './signal';

/** The open strings of a guitar (82-330 Hz) with room for badly detuned ones. */
const MIN_FREQUENCY = 70;
const MAX_FREQUENCY = 400;

/** RMS below which a frame counts as silence. Phone microphones without gain control are quiet. */
const MIN_SIGNAL_LEVEL = 0.002;

/** Share of the signal that may differ from one period to the next before it counts as noise. */
const MAX_APERIODICITY = 0.15;

/**
 * Every multiple of the period matches about equally well. The shortest lag within this margin of
 * the best one is the period itself, which avoids readings an octave too low.
 */
const APERIODICITY_MARGIN = 0.05;

/** Enough for the pitch and its main harmonics, at a small fraction of the work. */
const COARSE_SAMPLE_RATE = 12000;

/** Two periods to compare, plus one to move them by. */
const MIN_PERIODS_PER_FRAME = 3;

interface Dip {
  position: number;
  value: number;
}

/** Sum of squared differences between the signal and itself, moved by `lag` samples. */
function differenceAt(samples: Float32Array, lag: number, windowLength: number): number {
  let sum = 0;
  for (let index = 0; index < windowLength; index += 1) {
    const difference = samples[index]! - samples[index + lag]!;
    sum += difference * difference;
  }
  return sum;
}

/**
 * YIN's cumulative mean normalised difference for lags 0 to `maxLag`: near 0 where the signal
 * repeats itself, around 1 where it does not.
 */
function aperiodicityByLag(samples: Float32Array, maxLag: number): Float32Array {
  const windowLength = samples.length - maxLag;
  const aperiodicity = new Float32Array(maxLag + 1).fill(1);
  let cumulativeDifference = 0;
  for (let lag = 1; lag <= maxLag; lag += 1) {
    const difference = differenceAt(samples, lag, windowLength);
    cumulativeDifference += difference;
    if (cumulativeDifference > 0) aperiodicity[lag] = (difference * lag) / cumulativeDifference;
  }
  return aperiodicity;
}

/** Finds the bottom between samples by fitting a parabola through a local minimum. */
function interpolateDip(values: Float32Array, index: number): Dip {
  const previous = values[index - 1]!;
  const lowest = values[index]!;
  const next = values[index + 1]!;
  const slope = (next - previous) / 2;
  const curvature = previous - 2 * lowest + next;
  if (curvature === 0) return { position: index, value: lowest };
  return { position: index - slope / curvature, value: lowest - slope ** 2 / (2 * curvature) };
}

function findDips(values: Float32Array): Dip[] {
  const dips: Dip[] = [];
  for (let index = 1; index < values.length - 1; index += 1) {
    const isLocalMinimum =
      values[index]! < values[index - 1]! && values[index]! <= values[index + 1]!;
    if (isLocalMinimum) dips.push(interpolateDip(values, index));
  }
  return dips;
}

/** Period in samples, or `null` when the signal does not repeat clearly enough. */
function findPeriod(samples: Float32Array, maxPeriod: number): number | null {
  const dips = findDips(aperiodicityByLag(samples, maxPeriod + 1));
  const lowestValue = Math.min(...dips.map((dip) => dip.value));
  if (lowestValue > MAX_APERIODICITY) return null;
  const period = dips.find((dip) => dip.value <= lowestValue + APERIODICITY_MARGIN);
  return period?.position ?? null;
}

/** Repeats the search at full resolution, only within `searchRadius` of the estimated period. */
function refinePeriod(samples: Float32Array, estimate: number, searchRadius: number): number {
  const firstLag = Math.round(estimate) - searchRadius;
  const lastLag = firstLag + 2 * searchRadius;
  const windowLength = samples.length - lastLag;
  const differences = new Float32Array(lastLag - firstLag + 1).map((_, index) =>
    differenceAt(samples, firstLag + index, windowLength),
  );
  const [deepestDip] = findDips(differences).sort((a, b) => a.value - b.value);
  return deepestDip ? firstLag + deepestDip.position : estimate;
}

function isInRange(frequency: number): boolean {
  return frequency >= MIN_FREQUENCY && frequency <= MAX_FREQUENCY;
}

/**
 * Finds the pitch of a plucked string in hertz, or `null` for silence, noise and pitches outside
 * the guitar's range. This is YIN in two passes: a coarse one over all lags of a downsampled
 * signal, then a precise one around the result, which is cheap enough for JavaScript on a phone.
 */
export function detectPitch(samples: Float32Array, sampleRate: number): number | null {
  const longestPeriod = sampleRate / MIN_FREQUENCY;
  const isTooShort = samples.length < MIN_PERIODS_PER_FRAME * longestPeriod;
  if (isTooShort || signalLevel(samples) < MIN_SIGNAL_LEVEL) return null;

  const factor = Math.max(1, Math.floor(sampleRate / COARSE_SAMPLE_RATE));
  const coarsePeriod = findPeriod(downsample(samples, factor), Math.ceil(longestPeriod / factor));
  if (coarsePeriod === null || !isInRange(sampleRate / (coarsePeriod * factor))) return null;

  return sampleRate / refinePeriod(samples, coarsePeriod * factor, factor + 1);
}
