import { act, renderHook } from '@testing-library/react-native';
import { useFocusEffect } from 'expo-router';
import { useEffect } from 'react';

import { createClickPlayer } from '@/shared/audio';

import { createFakeClickPlayer } from './fakeClickPlayer';
import { useMetronomePlayback } from './useMetronomePlayback';
import { useMetronomeSettings } from './useMetronomeSettings';

jest.mock('@/shared/audio', () => ({ createClickPlayer: jest.fn() }));
jest.mock('expo-router', () => ({ useFocusEffect: jest.fn() }));

let blurTab: () => void;
let fake: ReturnType<typeof createFakeClickPlayer>;

/** The tab is focused from the start; `blurTab` runs the cleanup, as leaving the tab would. */
function useFakeFocusEffect(effect: () => (() => void) | undefined | void) {
  useEffect(() => {
    const cleanUp = effect() ?? (() => {});
    blurTab = cleanUp;
    return cleanUp;
  }, [effect]);
}

async function renderPlayback() {
  const view = await renderHook(() => useMetronomePlayback());
  const toggle = () => act(() => view.result.current.toggle());
  const wait = (ms: number) => act(() => jest.advanceTimersByTime(ms));
  return { ...view, toggle, wait };
}

function getIntervals(): number[] {
  const times = fake.getClicks().map((click) => click.time);
  return times.slice(1).map((time, index) => Number((time - (times[index] ?? 0)).toFixed(6)));
}

const getClickCount = () => fake.getClicks().length;

beforeEach(() => {
  jest.useFakeTimers();
  fake = createFakeClickPlayer();
  jest.mocked(createClickPlayer).mockReturnValue(fake.player);
  jest.mocked(useFocusEffect).mockImplementation(useFakeFocusEffect);
  useMetronomeSettings.setState({ tempo: 120, timeSignature: '4/4' });
});

afterEach(() => jest.useRealTimers());

describe('useMetronomePlayback', () => {
  it('is silent until started', async () => {
    const { result, wait } = await renderPlayback();
    await wait(1000);

    expect(result.current).toMatchObject({ isPlaying: false, currentBeat: null });
    expect(getClickCount()).toBe(0);
  });

  it('clicks steadily and accents the first beat of each bar', async () => {
    const { result, toggle, wait } = await renderPlayback();
    await toggle();
    await wait(3800);

    expect(result.current.isPlaying).toBe(true);
    expect(getClickCount()).toBe(8);
    expect(new Set(getIntervals())).toEqual(new Set([0.5]));
    expect(fake.getClicks().map((click) => click.accent)).toEqual([
      ...[true, false, false, false],
      ...[true, false, false, false],
    ]);
  });

  it('shows a beat when it sounds, not when it is scheduled', async () => {
    const { result, toggle, wait } = await renderPlayback();
    await toggle();
    expect(getClickCount()).toBe(1);
    expect(result.current.currentBeat).toBeNull();

    await wait(75);
    expect(result.current.currentBeat).toBe(0);

    await wait(400);
    expect(getClickCount()).toBe(2);
    expect(result.current.currentBeat).toBe(0);

    await wait(100);
    expect(result.current.currentBeat).toBe(1);
  });

  it('applies a new tempo from the next beat without moving that beat', async () => {
    const { toggle, wait } = await renderPlayback();
    await toggle();
    await wait(1100);
    await act(() => useMetronomeSettings.getState().setTempo(240));
    await wait(1000);

    expect(getIntervals().slice(0, 5)).toEqual([0.5, 0.5, 0.5, 0.25, 0.25]);
  });

  it('applies a new time signature while playing', async () => {
    const { toggle, wait } = await renderPlayback();
    await toggle();
    await wait(200);
    await act(() => useMetronomeSettings.getState().setTimeSignature('2/4'));
    await wait(1600);

    expect(fake.getClicks().map((click) => click.accent)).toEqual([true, false, true, false]);
  });

  it('skips the beats missed while the page was throttled', async () => {
    const { toggle, wait } = await renderPlayback();
    await toggle();
    await wait(300);
    const clickCount = getClickCount();

    jest.setSystemTime(Date.now() + 10_000);
    await wait(500);

    const lateClicks = fake.getClicks().slice(clickCount);
    expect(lateClicks.length).toBeLessThanOrEqual(2);
    expect(lateClicks.every((click) => click.time > 10)).toBe(true);
  });

  it('stops at once and starts the next run on an accent', async () => {
    const { result, toggle, wait } = await renderPlayback();
    await toggle();
    await wait(900);
    await toggle();
    const clickCount = getClickCount();
    await wait(1000);

    expect(result.current).toMatchObject({ isPlaying: false, currentBeat: null });
    expect(getClickCount()).toBe(clickCount);

    await toggle();
    expect(fake.getClicks().at(-1)?.accent).toBe(true);
  });

  it('pauses the audio clock between runs and keeps the first click of the next one', async () => {
    const { toggle, wait } = await renderPlayback();
    await toggle();
    await wait(900);
    await toggle();
    expect(fake.isRunning()).toBe(false);
    const clickCount = getClickCount();
    const stoppedAt = fake.player.currentTime;
    await wait(5000);

    await toggle();
    await wait(1100);

    expect(fake.isRunning()).toBe(true);
    const firstClickAt = fake.getClicks()[clickCount]?.time ?? 0;
    expect(firstClickAt - stoppedAt).toBeCloseTo(0.05);
    expect(getIntervals().slice(clickCount)).toEqual([0.5, 0.5]);
  });

  it('stops when its tab loses focus', async () => {
    const { result, toggle, wait } = await renderPlayback();
    await toggle();
    await wait(600);
    await act(() => blurTab());
    const clickCount = getClickCount();
    await wait(1000);

    expect(result.current.isPlaying).toBe(false);
    expect(getClickCount()).toBe(clickCount);
  });

  it('stops when it is unmounted', async () => {
    const { toggle, wait, unmount } = await renderPlayback();
    await toggle();
    await wait(600);
    await unmount();
    const clickCount = getClickCount();
    await wait(1000);

    expect(getClickCount()).toBe(clickCount);
  });
});
