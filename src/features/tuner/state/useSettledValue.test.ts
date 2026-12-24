import { act, renderHook } from '@testing-library/react-native';

import { useSettledValue } from './useSettledValue';

const DELAY_MS = 1000;

describe('useSettledValue', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });
  afterEach(() => {
    jest.useRealTimers();
  });

  it('skips values that do not last', async () => {
    const { result, rerender } = await renderHook(
      ({ value }: { value: string }) => useSettledValue(value, DELAY_MS),
      { initialProps: { value: 'flat' } },
    );

    await rerender({ value: 'in tune' });
    await act(() => jest.advanceTimersByTime(DELAY_MS - 1));
    await rerender({ value: 'sharp' });
    await act(() => jest.advanceTimersByTime(DELAY_MS - 1));
    expect(result.current).toBe('flat');

    await act(() => jest.advanceTimersByTime(1));
    expect(result.current).toBe('sharp');
  });
});
