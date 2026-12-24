import type { PropsWithChildren } from 'react';
import { SafeAreaInsetsContext, useSafeAreaInsets } from 'react-native-safe-area-context';

import { useDeviceFrame } from './useDeviceFrame';

/** Portrait insets of an iPhone with a Dynamic Island, which a browser frame cannot report. */
const IPHONE_INSETS = { top: 59, right: 0, bottom: 34, left: 0 };

/** Gives the content iPhone safe-area insets inside the showcase phone, real ones elsewhere. */
export function DeviceFrameInsets({ children }: PropsWithChildren) {
  const deviceInsets = useSafeAreaInsets();
  const insets = useDeviceFrame() === 'iphone' ? IPHONE_INSETS : deviceInsets;
  return <SafeAreaInsetsContext.Provider value={insets}>{children}</SafeAreaInsetsContext.Provider>;
}
