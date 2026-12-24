import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { theme } from '@/shared/theme';

import { FOCUS_PICKER_HEIGHT } from './FocusPicker';
import { TRANSPORT_HEIGHT } from './Transport';
import { useRingSize } from './useRingSize';

interface HeroFrameProps {
  ring: (size: number) => ReactNode;
  status?: ReactNode;
  focusPicker?: ReactNode;
  transport?: ReactNode;
}

const STATUS_HEIGHT = 20;
const GAP = theme.spacing.md;
const HEIGHT_BELOW_RING =
  STATUS_HEIGHT + FOCUS_PICKER_HEIGHT + TRANSPORT_HEIGHT + 2 * GAP + theme.spacing.sm;

/** Every part has its place before the saved practice is read, so nothing moves when it is. */
export function HeroFrame({ ring, status, focusPicker, transport }: HeroFrameProps) {
  const size = useRingSize(HEIGHT_BELOW_RING);
  return (
    <View>
      <View style={[styles.ring, { width: size, height: size }]}>{ring(size)}</View>
      <View style={styles.status}>{status}</View>
      <View style={styles.focusPicker}>{focusPicker}</View>
      <View style={styles.transport}>{transport}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  ring: { alignSelf: 'center', alignItems: 'center', justifyContent: 'center' },
  status: { height: STATUS_HEIGHT, marginTop: theme.spacing.sm, alignItems: 'center' },
  focusPicker: { height: FOCUS_PICKER_HEIGHT, marginTop: GAP },
  transport: { height: TRANSPORT_HEIGHT, marginTop: GAP },
});
