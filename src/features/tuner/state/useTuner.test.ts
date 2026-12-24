import { act, renderHook } from '@testing-library/react-native';
import { useFocusEffect } from 'expo-router';

import { createMicrophoneSource, MicrophoneError, type FrameListener } from '@/shared/audio';

import { HOLD_DURATION_MS } from '../domain/pitchTrack';
import { STANDARD_TUNING } from '../domain/guitarStrings';
import { useTuner } from './useTuner';

jest.mock('expo-router', () => ({ useFocusEffect: jest.fn() }));
jest.mock('@/shared/audio', () => ({
  createMicrophoneSource: jest.fn(),
  MicrophoneError: jest.requireActual('@/shared/audio/MicrophoneError').MicrophoneError,
}));

const SAMPLE_RATE = 48000;
const FRAME_LENGTH = 4096;

const silentFrame = new Float32Array(FRAME_LENGTH);
const toneFrame = (frequency: number) =>
  silentFrame.map((_, index) => 0.3 * Math.sin((2 * Math.PI * frequency * index) / SAMPLE_RATE));

function installFakeMicrophone() {
  let emitFrame: FrameListener = () => {};
  const microphone = {
    start: jest.fn((onFrame: FrameListener) => {
      emitFrame = onFrame;
      return Promise.resolve();
    }),
    stop: jest.fn(),
  };
  jest.mocked(createMicrophoneSource).mockReturnValue(microphone);
  const hear = (samples: Float32Array, frameCount = 1) =>
    act(() => {
      for (let frame = 0; frame < frameCount; frame += 1) emitFrame(samples, SAMPLE_RATE);
    });
  return { microphone, hear };
}

async function renderListeningTuner() {
  const fake = installFakeMicrophone();
  const { result } = await renderHook(() => useTuner());
  await act(() => result.current.start());
  return { ...fake, result };
}

function blurScreen() {
  const cleanUp = jest.mocked(useFocusEffect).mock.lastCall?.[0]();
  return act(() => cleanUp?.());
}

describe('useTuner', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });
  afterEach(() => {
    jest.useRealTimers();
  });

  it('is listening once sound arrives', async () => {
    const { result, hear } = await renderListeningTuner();
    expect(result.current.status).toBe('starting');

    await hear(silentFrame);

    expect(result.current).toMatchObject({ status: 'listening', reading: null });
  });

  it('picks the nearest string, or measures against the locked one', async () => {
    const { result, hear } = await renderListeningTuner();
    await hear(toneFrame(112), 3);
    expect(result.current.reading).toMatchObject({ string: { number: 5 }, tuning: 'sharp' });

    await act(() => result.current.lockString(STANDARD_TUNING[2]!));
    expect(result.current.reading).toMatchObject({ string: { number: 4 }, tuning: 'flat' });
  });

  it('drops the reading after a lasting silence', async () => {
    const { result, hear } = await renderListeningTuner();
    await hear(toneFrame(110), 3);

    await hear(silentFrame);
    expect(result.current.reading).not.toBeNull();

    jest.advanceTimersByTime(HOLD_DURATION_MS + 1);
    await hear(silentFrame);
    expect(result.current.reading).toBeNull();
  });

  it('releases the microphone when the screen loses focus', async () => {
    const { result, microphone, hear } = await renderListeningTuner();
    await hear(toneFrame(110), 3);

    await blurScreen();

    expect(microphone.stop).toHaveBeenCalled();
    expect(result.current).toMatchObject({ status: 'idle', reading: null });
  });

  it('explains why the microphone did not start, and can retry', async () => {
    const { microphone, hear } = installFakeMicrophone();
    microphone.start.mockRejectedValueOnce(new MicrophoneError('permission-denied'));
    const { result } = await renderHook(() => useTuner());

    await act(() => result.current.start());
    expect(result.current.status).toBe('permission-denied');

    await act(() => result.current.start());
    await hear(silentFrame);
    expect(result.current.status).toBe('listening');
  });

  it('ignores a refusal that comes after the screen lost focus', async () => {
    const { microphone } = installFakeMicrophone();
    let refuse = () => {};
    microphone.start.mockImplementationOnce(
      () =>
        new Promise((_, reject) => {
          refuse = () => reject(new MicrophoneError('permission-denied'));
        }),
    );
    const { result } = await renderHook(() => useTuner());
    await act(() => result.current.start());

    await blurScreen();
    await act(() => refuse());

    expect(result.current.status).toBe('idle');
  });
});
