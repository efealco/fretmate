import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet } from 'react-native';

import { theme, type ColorName } from '@/shared/theme';

interface BeatPulseProps {
  color: ColorName;
}

/** Shorter than a beat at the fastest tempo, so pulses never overlap. */
const PULSE_DURATION_MS = 240;
const PULSE_START_OPACITY = 0.45;
const PULSE_END_SCALE = 1.45;

/** A ring of light that spreads and fades once, when it is mounted. */
export function BeatPulse({ color }: BeatPulseProps) {
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: PULSE_DURATION_MS,
      easing: Easing.out(Easing.quad),
      useNativeDriver: Platform.OS !== 'web',
    });
    animation.start();
    return () => animation.stop();
  }, [progress]);

  const opacity = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [PULSE_START_OPACITY, 0],
  });
  const scale = progress.interpolate({ inputRange: [0, 1], outputRange: [1, PULSE_END_SCALE] });

  return (
    <Animated.View
      style={[
        StyleSheet.absoluteFill,
        styles.pulse,
        { backgroundColor: theme.colors[color], opacity, transform: [{ scale }] },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  pulse: { borderRadius: theme.radii.pill },
});
