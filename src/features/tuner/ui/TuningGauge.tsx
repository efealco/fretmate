import type { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';

import type { TuningReading } from '../domain/tuningReading';
import { GAUGE_HEIGHT, GAUGE_WIDTH } from './gaugeGeometry';
import { GaugeNeedle } from './GaugeNeedle';
import { GaugeScale } from './GaugeScale';
import { tuningColors } from './tuningColors';

interface TuningGaugeProps {
  reading: TuningReading | null;
}

const MAX_WIDTH = 380;

/** Shows how far off the string is; the children sit in the middle, under the arc. */
export function TuningGauge({ reading, children }: PropsWithChildren<TuningGaugeProps>) {
  return (
    <View style={styles.gauge}>
      <GaugeScale />
      {reading && <GaugeNeedle cents={reading.cents} color={tuningColors[reading.tuning]} />}
      <View style={styles.middle}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  gauge: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: MAX_WIDTH,
    aspectRatio: GAUGE_WIDTH / GAUGE_HEIGHT,
  },
  middle: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'flex-end' },
});
