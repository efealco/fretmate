import { createFrameLoop } from './frameLoop';

function createManualScheduler() {
  let pending: ((milliseconds: number) => void) | null = null;
  return {
    request(callback: (milliseconds: number) => void) {
      pending = callback;
      return 1;
    },
    cancel() {
      pending = null;
    },
    isWaiting: () => pending !== null,
    runFrame(milliseconds: number) {
      const callback = pending;
      pending = null;
      callback?.(milliseconds);
    },
  };
}

describe('createFrameLoop', () => {
  it('tells every listener the time and the length of the frame', () => {
    const scheduler = createManualScheduler();
    const loop = createFrameLoop(scheduler);
    const first = jest.fn();
    const second = jest.fn();
    loop.subscribe(first);
    loop.subscribe(second);

    scheduler.runFrame(1000);
    scheduler.runFrame(1016);

    expect(first).toHaveBeenNthCalledWith(1, 1, 0);
    expect(second).toHaveBeenLastCalledWith(1.016, expect.closeTo(0.016));
  });

  it('shortens the frame after a pause', () => {
    const scheduler = createManualScheduler();
    const listener = jest.fn();
    createFrameLoop(scheduler).subscribe(listener);

    scheduler.runFrame(1000);
    scheduler.runFrame(61_000);

    expect(listener).toHaveBeenLastCalledWith(61, 0.1);
  });

  it('drops a listener that has settled', () => {
    const scheduler = createManualScheduler();
    const listener = jest.fn(() => false);
    createFrameLoop(scheduler).subscribe(listener);

    scheduler.runFrame(1000);

    expect(listener).toHaveBeenCalledTimes(1);
    expect(scheduler.isWaiting()).toBe(false);
  });

  it('stops asking for frames when the last listener leaves', () => {
    const scheduler = createManualScheduler();
    const unsubscribe = createFrameLoop(scheduler).subscribe(jest.fn());

    unsubscribe();

    expect(scheduler.isWaiting()).toBe(false);
  });
});
