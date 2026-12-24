import { useSyncExternalStore } from 'react';
import { Dimensions } from 'react-native';

import { resolveLayoutMode, type LayoutMode } from './layoutMode';

function subscribeToWindowSize(onChange: () => void): () => void {
  const subscription = Dimensions.addEventListener('change', onChange);
  return () => subscription.remove();
}

const readLayoutMode = () => resolveLayoutMode(Dimensions.get('window').width);

/**
 * Unlike `useWindowDimensions`, this hydrates static HTML safely: the first web render matches the
 * server's, which has no window, and the real mode follows right after.
 */
export function useLayoutMode(): LayoutMode {
  return useSyncExternalStore(subscribeToWindowSize, readLayoutMode, () => 'tabs');
}
