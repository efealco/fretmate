import { useId } from 'react';
import { Animated, StyleSheet } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

import { useSettleAnimation } from '@/shared/motion';
import { theme, withAlpha } from '@/shared/theme';

import { DIAL } from './dialProportions';

interface DialLightProps {
  radius: number;
  isOn: boolean;
}

/** Warm light inside the dial, as from the sound hole of a guitar, while the metronome runs. */
export function DialLight({ radius, isOn }: DialLightProps) {
  const gradientId = useId();
  const opacity = useSettleAnimation(isOn ? 1 : 0);
  const holeRadius = radius * (1 - DIAL.ringWidth);
  return (
    <Animated.View style={[styles.light, { opacity }]} aria-hidden>
      <Svg
        width={2 * radius}
        height={2 * radius}
        viewBox={`${-radius} ${-radius} ${2 * radius} ${2 * radius}`}
      >
        <Defs>
          <RadialGradient id={gradientId} cx="50%" cy="50%" r="50%">
            <Stop offset={0.35} stopColor={theme.colors.amber} stopOpacity={0} />
            <Stop offset={0.75} stopColor={theme.colors.amber} stopOpacity={0.09} />
            <Stop offset={1} stopColor={theme.colors.amber} stopOpacity={0.34} />
          </RadialGradient>
        </Defs>
        <Circle r={holeRadius} fill={`url(#${gradientId})`} />
        <Circle r={holeRadius} fill="none" stroke={withAlpha('amber', 0.8)} strokeWidth={1.5} />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  light: { ...StyleSheet.absoluteFill, pointerEvents: 'none' },
});
