import { StyleSheet, View } from 'react-native';

import { theme } from '@/shared/theme';

import { DriftingView } from './DriftingView';
import type { Drift } from './driftTiming';
import { StageLight } from './StageLight';

const COLD_DRIFT: Drift = { seconds: 19, translateX: '16%', translateY: '10%', scale: 1.15 };
const WARM_DRIFT: Drift = { seconds: 26, translateX: '-14%', translateY: '-12%', scale: 1.2 };

/**
 * The dark stage behind every screen: one cold and one warm light that drift slowly. Each light is
 * painted once and only moved, which is work for the compositor alone.
 */
export function Stage() {
  return (
    <View style={styles.stage} aria-hidden>
      <DriftingView drift={COLD_DRIFT} style={[styles.light, styles.cold]}>
        <StageLight color="deepBlue" strength={0.5} />
      </DriftingView>
      <DriftingView drift={WARM_DRIFT} style={[styles.light, styles.warm]}>
        <StageLight color="amber" strength={0.17} />
      </DriftingView>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
    backgroundColor: theme.colors.night,
    pointerEvents: 'none',
  },
  light: { position: 'absolute' },
  cold: { width: '130%', height: '90%', left: '-55%', top: '-35%' },
  warm: { width: '120%', height: '80%', right: '-55%', bottom: '-35%' },
});
