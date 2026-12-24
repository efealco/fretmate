import { useCallback, useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';

export interface Size {
  width: number;
  height: number;
}

/** Size of the view that gets the returned handler; `initialSize` until it is known. */
export function useMeasuredSize(initialSize: Size) {
  const [size, setSize] = useState(initialSize);
  const onLayout = useCallback(({ nativeEvent }: LayoutChangeEvent) => {
    const { width, height } = nativeEvent.layout;
    // Screens behind the current one are measured as nothing.
    if (width > 0 && height > 0) setSize({ width, height });
  }, []);
  return [size, onLayout] as const;
}
