import { useEffect, useState, type PropsWithChildren } from 'react';
import { Animated, Easing, type StyleProp, type ViewStyle } from 'react-native';

import { useReducedMotion } from '@/shared/motion';

import type { Drift } from './driftTiming';

interface DriftingViewProps {
  drift: Drift;
  style?: StyleProp<ViewStyle>;
}

const MS_PER_SECOND = 1000;

/** Drifts there and back for ever on the native driver, without involving JavaScript. */
export function DriftingView({ drift, style, children }: PropsWithChildren<DriftingViewProps>) {
  const isMotionReduced = useReducedMotion();
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (isMotionReduced) return;
    const moveTo = (toValue: number) =>
      Animated.timing(progress, {
        toValue,
        duration: drift.seconds * MS_PER_SECOND,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      });
    const animation = Animated.loop(Animated.sequence([moveTo(1), moveTo(0)]));
    animation.start();
    return () => animation.stop();
  }, [progress, drift.seconds, isMotionReduced]);

  const follow = (from: string | number, to: string | number) =>
    progress.interpolate({ inputRange: [0, 1], outputRange: [from, to] as string[] });

  return (
    <Animated.View
      style={[
        style,
        {
          transform: [
            { translateX: follow('0%', drift.translateX) },
            { translateY: follow('0%', drift.translateY) },
            { scale: follow(1, drift.scale) },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}
