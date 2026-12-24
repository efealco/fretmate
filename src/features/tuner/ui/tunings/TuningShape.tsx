import { Animated, StyleSheet, View } from 'react-native';

import { useSettleAnimation } from '@/shared/motion';
import { theme, withAlpha } from '@/shared/theme';

import type { GuitarTuning } from '../../domain/guitarTunings';

const HEIGHT = 44;
const STRING_GAP = 15;
const BEAD_SIZE = 9;
/** Where the beads of standard tuning sit. */
const STANDARD_Y = 9;
const SEMITONE_HEIGHT = 11;
const GAUGES = [3, 2.6, 2.2, 1.8, 1.4, 1] as const;

/**
 * A tuning as six strings with a bead on each: beads that slide down show which strings go lower
 * than in standard tuning, and how far.
 */
export function TuningShape({ tuning }: { tuning: GuitarTuning }) {
  const slide = useSettleAnimation(1, { from: 0 });
  return (
    <View style={styles.shape} aria-hidden>
      <View style={styles.standardLine} />
      {tuning.shifts.map((shift, index) => {
        const drop = -shift * SEMITONE_HEIGHT;
        const translateY = slide.interpolate({ inputRange: [0, 1], outputRange: [0, drop] });
        return (
          <View key={tuning.strings[index]!.number} style={styles.lane}>
            <View style={[styles.string, { width: GAUGES[index] }]} />
            <Animated.View
              style={[styles.bead, drop > 0 && styles.loweredBead, { transform: [{ translateY }] }]}
            />
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  shape: { flexDirection: 'row', height: HEIGHT },
  standardLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: STANDARD_Y - 0.5,
    height: 1,
    backgroundColor: withAlpha('cream', 0.22),
  },
  lane: { width: STRING_GAP, alignItems: 'center' },
  string: { height: '100%', backgroundColor: withAlpha('cream', 0.3) },
  bead: {
    position: 'absolute',
    top: STANDARD_Y - BEAD_SIZE / 2,
    width: BEAD_SIZE,
    height: BEAD_SIZE,
    borderRadius: BEAD_SIZE / 2,
    backgroundColor: theme.colors.cream,
  },
  loweredBead: {
    backgroundColor: theme.colors.amber,
    boxShadow: `0px 0px 10px ${withAlpha('amber', 0.7)}`,
  },
});
