function mean(samples: Float32Array): number {
  return samples.reduce((sum, sample) => sum + sample, 0) / samples.length;
}

/** RMS around the mean, because a microphone's constant offset is not sound. */
export function signalLevel(samples: Float32Array): number {
  const offset = mean(samples);
  const energy = samples.reduce((sum, sample) => sum + (sample - offset) ** 2, 0);
  return Math.sqrt(energy / samples.length);
}

/** Averages each group of `factor` samples, which also softens what would alias. */
export function downsample(samples: Float32Array, factor: number): Float32Array {
  return new Float32Array(Math.floor(samples.length / factor)).map((_, index) =>
    mean(samples.subarray(index * factor, (index + 1) * factor)),
  );
}

const QUIET_DECIBELS = -54;
const LOUD_DECIBELS = -14;
const LOUDNESS_STEPS = 10;

/** A level on the scale of the ear, 0 to 1, in steps too small to see. */
export function loudnessOf(level: number): number {
  const decibels = 20 * Math.log10(level);
  const loudness = (decibels - QUIET_DECIBELS) / (LOUD_DECIBELS - QUIET_DECIBELS);
  return Math.round(Math.min(1, Math.max(0, loudness)) * LOUDNESS_STEPS) / LOUDNESS_STEPS;
}
