import { act, render } from '@testing-library/react-native';
import Svg from 'react-native-svg';

import { MotionScope } from './MotionScope';
import { setPathData } from './setPathData';
import { StringWave } from './StringWave';

jest.mock('./setPathData', () => ({ setPathData: jest.fn() }));

const RING_OUT_MS = 3000;

const scene = (pluckKey: string, isActive = true) => (
  <MotionScope isActive={isActive}>
    <Svg>
      <StringWave from={{ x: 0, y: 5 }} to={{ x: 100, y: 5 }} pluckKey={pluckKey} />
    </Svg>
  </MotionScope>
);

const drawnPaths = () => jest.mocked(setPathData).mock.calls.map(([, data]) => data);

const passTime = (milliseconds: number) => act(() => jest.advanceTimersByTime(milliseconds));

describe('StringWave', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('rings when the pluck key changes and then comes to rest', async () => {
    const { rerender } = await render(scene('a'));
    const stillPath = drawnPaths()[0];
    await passTime(RING_OUT_MS);
    jest.mocked(setPathData).mockClear();

    await rerender(scene('b'));
    await passTime(100);
    expect(drawnPaths().some((path) => path !== stillPath)).toBe(true);

    await passTime(RING_OUT_MS);
    expect(drawnPaths().at(-2)).toBe(stillPath);
    jest.mocked(setPathData).mockClear();
    await passTime(RING_OUT_MS);
    expect(setPathData).not.toHaveBeenCalled();
  });

  it('stays still in a scope that is not active', async () => {
    const { rerender } = await render(scene('a', false));
    jest.mocked(setPathData).mockClear();

    await rerender(scene('b', false));
    await passTime(100);

    expect(setPathData).not.toHaveBeenCalled();
  });
});
