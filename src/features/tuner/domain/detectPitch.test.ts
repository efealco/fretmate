import { detectPitch } from './detectPitch';
import { GUITAR_TUNINGS, STANDARD_TUNING } from './guitarTunings';
import { centsBetween } from './note';

const FRAME_LENGTH = 4096;
const SAMPLE_RATES = [44100, 48000];
const MAX_ERROR_CENTS = 2;

const BRIGHT = [0.2, 0.2, 0.15, 0.12, 0.1, 0.08, 0.06, 0.05];
const WEAK_FUNDAMENTAL = [0.02, 0.2, 0.15, 0.1, 0.05];

type Waveform = (timeInSeconds: number) => number;

/** `harmonics` holds the amplitudes of the fundamental, the second harmonic, and so on. */
function tone(frequency: number, harmonics: readonly number[] = [0.3]): Waveform {
  return (time) =>
    harmonics.reduce(
      (sum, amplitude, index) =>
        // The phase offset keeps the harmonics from all starting at zero.
        sum + amplitude * Math.sin(2 * Math.PI * frequency * (index + 1) * time + index),
      0,
    );
}

/** Repeatable white noise from a linear congruential generator. */
function createNoise(amplitude: number): Waveform {
  let seed = 1;
  return () => {
    seed = (seed * 48271) % 2147483647;
    return amplitude * ((2 * seed) / 2147483647 - 1);
  };
}

const mix =
  (...waveforms: Waveform[]): Waveform =>
  (time) =>
    waveforms.reduce((sum, waveform) => sum + waveform(time), 0);

const record = (waveform: Waveform, sampleRate = 48000, length = FRAME_LENGTH) =>
  Float32Array.from({ length }, (_, index) => waveform(index / sampleRate));

function expectPitch(samples: Float32Array, sampleRate: number, expected: number) {
  const detected = detectPitch(samples, sampleRate);
  expect(detected).not.toBeNull();
  expect(Math.abs(centsBetween(detected!, expected))).toBeLessThan(MAX_ERROR_CENTS);
}

describe.each(SAMPLE_RATES)('detectPitch at %i Hz', (sampleRate) => {
  describe.each(STANDARD_TUNING.strings)('string $number', ({ frequency }) => {
    it.each([-150, -40, -3, 0, 7, 60, 150])('hears it %i cents off', (cents) => {
      const detuned = frequency * 2 ** (cents / 1200);
      expectPitch(record(tone(detuned), sampleRate), sampleRate, detuned);
    });

    it.each([
      ['bright', BRIGHT],
      ['with a weak fundamental', WEAK_FUNDAMENTAL],
      ['with a dominant octave', [0.08, 0.3, 0.06, 0.1]],
    ])('makes no octave error on a tone %s', (_, harmonics) => {
      expectPitch(record(tone(frequency, harmonics), sampleRate), sampleRate, frequency);
    });
  });

  it.each(GUITAR_TUNINGS)('hears the lowest string of $id, also when it is off', ({ strings }) => {
    const { frequency } = strings[0]!;
    for (const cents of [-80, -30, 0, 30, 200]) {
      const detuned = frequency * 2 ** (cents / 1200);
      expectPitch(record(tone(detuned, BRIGHT), sampleRate), sampleRate, detuned);
      expectPitch(record(tone(detuned, WEAK_FUNDAMENTAL), sampleRate), sampleRate, detuned);
    }
  });

  it('hears a decaying string through background noise', () => {
    const pluck = tone(110, [0.1, 0.06, 0.04]);
    const decayingPluck: Waveform = (time) => pluck(time) * Math.exp(-4 * time);
    const samples = record(mix(decayingPluck, createNoise(0.01)), sampleRate);
    expectPitch(samples, sampleRate, 110);
  });
});

describe('detectPitch', () => {
  it.each([
    ['silence', () => 0],
    ['a constant offset', () => 0.2],
    ['a very quiet tone', tone(110, [0.001])],
    ['noise', createNoise(0.3)],
    ['a tone above the range', tone(700)],
    ['mains hum below the range', tone(50)],
  ])('hears no pitch in %s', (_, waveform) => {
    expect(detectPitch(record(waveform), 48000)).toBeNull();
  });

  it('needs a frame that holds several periods', () => {
    expect(detectPitch(record(tone(110), 48000, 1024), 48000)).toBeNull();
  });
});
