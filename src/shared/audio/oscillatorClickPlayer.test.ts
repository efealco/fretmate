import { createOscillatorClickPlayer } from './oscillatorClickPlayer';

function createFakeContext() {
  const startTimes: number[] = [];
  const envelopes: { disconnect: jest.Mock }[] = [];
  const createParam = () => ({
    setValueAtTime: jest.fn(),
    exponentialRampToValueAtTime: jest.fn(),
  });
  const createNode = () => ({ connect: jest.fn(), disconnect: jest.fn() });

  const context = {
    currentTime: 0,
    destination: createNode(),
    resume: jest.fn(() => Promise.resolve()),
    suspend: jest.fn(() => Promise.resolve()),
    createOscillator: () => ({
      ...createNode(),
      frequency: createParam(),
      start: (atTime: number) => startTimes.push(atTime),
      stop: jest.fn(),
    }),
    createGain: () => {
      const envelope = { ...createNode(), gain: createParam() };
      envelopes.push(envelope);
      return envelope;
    },
  };
  return { context, startTimes, envelopes };
}

describe('createOscillatorClickPlayer', () => {
  it('does not create the audio context before it is needed', async () => {
    const { context } = createFakeContext();
    const createContext = jest.fn(() => context);
    const player = createOscillatorClickPlayer(createContext);

    expect(player.currentTime).toBe(0);
    expect(createContext).not.toHaveBeenCalled();

    await player.resume();
    await player.resume();
    expect(createContext).toHaveBeenCalledTimes(1);
  });

  it('plays a late click right away', () => {
    const { context, startTimes } = createFakeContext();
    const player = createOscillatorClickPlayer(() => context);
    context.currentTime = 5;
    void player.resume();

    player.schedule(4, false);
    player.schedule(6, true);

    expect(startTimes).toEqual([5, 6]);
  });

  it('cancels only clicks that have not started', () => {
    const { context, envelopes } = createFakeContext();
    const player = createOscillatorClickPlayer(() => context);
    player.schedule(1, true);
    player.schedule(2, false);
    context.currentTime = 1.01;

    player.cancelScheduled();

    expect(envelopes[0]?.disconnect).not.toHaveBeenCalled();
    expect(envelopes[1]?.disconnect).toHaveBeenCalledTimes(1);
  });

  describe('suspend', () => {
    beforeEach(() => jest.useFakeTimers());
    afterEach(() => jest.useRealTimers());

    it('lets a sounding click end before it suspends the context', () => {
      const { context } = createFakeContext();
      const player = createOscillatorClickPlayer(() => context);
      void player.resume();

      player.suspend();
      jest.advanceTimersByTime(50);
      expect(context.suspend).not.toHaveBeenCalled();

      jest.advanceTimersByTime(1000);
      expect(context.suspend).toHaveBeenCalledTimes(1);
    });

    it('keeps running when it is resumed right away', () => {
      const { context } = createFakeContext();
      const player = createOscillatorClickPlayer(() => context);
      void player.resume();

      player.suspend();
      void player.resume();
      jest.advanceTimersByTime(1000);

      expect(context.suspend).not.toHaveBeenCalled();
    });

    it('does not create a context', () => {
      const createContext = jest.fn(() => createFakeContext().context);
      createOscillatorClickPlayer(createContext).suspend();
      jest.advanceTimersByTime(1000);

      expect(createContext).not.toHaveBeenCalled();
    });
  });
});
