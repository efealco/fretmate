import { useEffect, useState } from 'react';
import { Animated, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { theme, type ColorName } from '@/shared/theme';

import {
  centsToAngle,
  GAUGE_CENTER,
  GAUGE_HEIGHT,
  GAUGE_RADIUS,
  GAUGE_WIDTH,
} from './gaugeGeometry';

interface GaugeNeedleProps {
  cents: number;
  color: ColorName;
}

/** Bridges the pause between readings, so the needle glides instead of jumping. */
const MOVE_DURATION_MS = 140;

const TIP_Y = GAUGE_CENTER.y - GAUGE_RADIUS - 6;
const BASE_Y = TIP_Y + 38;
const HALF_BASE_WIDTH = 6;
const CORNER_WIDTH = 3;

const NEEDLE_PATH = `M${GAUGE_CENTER.x} ${TIP_Y}l${HALF_BASE_WIDTH} ${BASE_Y - TIP_Y}h${-2 * HALF_BASE_WIDTH}Z`;

/** A short pointer along the scale, which leaves the middle of the gauge free for the note. */
export function GaugeNeedle({ cents, color }: GaugeNeedleProps) {
  const targetAngle = centsToAngle(cents);
  const [angle] = useState(() => new Animated.Value(targetAngle));

  useEffect(() => {
    // The native driver does not exist on the web, and one small transform does not need it.
    Animated.timing(angle, {
      toValue: targetAngle,
      duration: MOVE_DURATION_MS,
      useNativeDriver: false,
    }).start();
  }, [angle, targetAngle]);

  const rotate = angle.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '1deg'] });

  return (
    <Animated.View style={[styles.needle, { transform: [{ rotate }] }]}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${GAUGE_WIDTH} ${GAUGE_HEIGHT}`} aria-hidden>
        <Path
          d={NEEDLE_PATH}
          fill={theme.colors[color]}
          stroke={theme.colors[color]}
          strokeWidth={CORNER_WIDTH}
          strokeLinejoin="round"
        />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  needle: {
    ...StyleSheet.absoluteFill,
    transformOrigin: `50% ${(100 * GAUGE_CENTER.y) / GAUGE_HEIGHT}%`,
  },
});
