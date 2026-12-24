import { useSyncExternalStore } from 'react';
import { Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useLayoutMode } from '@/shared/device';

import { getRingSize } from './heroSize';

/** The static page has no window yet; this is the size of a common phone. */
const STATIC_WINDOW = { width: 390, height: 751 };

function subscribeToWindowSize(onChange: () => void): () => void {
  const subscription = Dimensions.addEventListener('change', onChange);
  return () => subscription.remove();
}

const readWidth = () => Dimensions.get('window').width;
const readHeight = () => Dimensions.get('window').height;

/** Unlike `useWindowDimensions`, this hydrates static HTML safely; see `useLayoutMode`. */
export function useRingSize(heightBelowRing: number): number {
  const layoutMode = useLayoutMode();
  const { top, bottom } = useSafeAreaInsets();
  const width = useSyncExternalStore(subscribeToWindowSize, readWidth, () => STATIC_WINDOW.width);
  const height = useSyncExternalStore(
    subscribeToWindowSize,
    readHeight,
    () => STATIC_WINDOW.height,
  );
  return getRingSize({ width, height: height - top - bottom }, layoutMode, heightBelowRing);
}
