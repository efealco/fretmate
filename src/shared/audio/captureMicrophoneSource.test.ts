import { captureMicrophoneSource } from './captureMicrophoneSource';
import { MicrophoneError } from './MicrophoneError';
import type { FrameListener } from './types';

const SAMPLE_RATE = 48000;

/** A capture whose opening is finished by the test, like a user answering the prompt. */
function createFakeCapture() {
  const close = jest.fn();
  let emitFrame: FrameListener = () => {};
  let finishOpening = () => {};
  const open = jest.fn((onFrame: FrameListener) => {
    emitFrame = onFrame;
    return new Promise<() => void>((resolve) => {
      finishOpening = () => resolve(close);
    });
  });
  return {
    open,
    close,
    finishOpening: () => finishOpening(),
    emitFrame: () => emitFrame(new Float32Array(1), SAMPLE_RATE),
  };
}

describe('captureMicrophoneSource', () => {
  it('delivers frames until stopped, then closes the capture', async () => {
    const capture = createFakeCapture();
    const source = captureMicrophoneSource(capture.open);
    const onFrame = jest.fn();
    const started = source.start(onFrame);
    capture.finishOpening();
    await started;

    capture.emitFrame();
    source.stop();
    capture.emitFrame();

    expect(onFrame).toHaveBeenCalledTimes(1);
    expect(capture.close).toHaveBeenCalledTimes(1);
  });

  it('closes a capture that was stopped while it was opening', async () => {
    const capture = createFakeCapture();
    const source = captureMicrophoneSource(capture.open);
    const started = source.start(jest.fn());

    source.stop();
    capture.finishOpening();
    await started;

    expect(capture.close).toHaveBeenCalledTimes(1);
  });

  it('passes on why the microphone could not be opened', async () => {
    const error = new MicrophoneError('permission-denied');
    const source = captureMicrophoneSource(() => Promise.reject(error));

    await expect(source.start(jest.fn())).rejects.toBe(error);
  });
});
