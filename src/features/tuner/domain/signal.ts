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
