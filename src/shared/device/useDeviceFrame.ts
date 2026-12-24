import { useSyncExternalStore } from 'react';

import { readFrameName } from './readFrameName';

/** 'iphone' when the page runs inside the phone drawn by the showcase, otherwise 'none'. */
export type DeviceFrame = 'iphone' | 'none';

const IPHONE_FRAME_NAME = 'iphone';

// `window.name` survives navigation inside the frame and never changes while the app runs.
const subscribeToNothing = () => () => {};

function readDeviceFrame(): DeviceFrame {
  return readFrameName() === IPHONE_FRAME_NAME ? 'iphone' : 'none';
}

export function useDeviceFrame(): DeviceFrame {
  return useSyncExternalStore(subscribeToNothing, readDeviceFrame, () => 'none');
}
