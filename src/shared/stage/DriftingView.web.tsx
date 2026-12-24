import type { PropsWithChildren } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { useReducedMotion } from '@/shared/motion';

import type { Drift } from './driftTiming';

interface DriftingViewProps {
  drift: Drift;
  style?: StyleProp<ViewStyle>;
}

/** React Native Web turns this into a CSS animation, which the browser runs off the main thread. */
function getAnimationStyle({ seconds, translateX, translateY, scale }: Drift): ViewStyle {
  const animation = {
    animationKeyframes: {
      to: { transform: [{ translateX }, { translateY }, { scale }] },
    },
    animationDuration: `${seconds}s`,
    animationTimingFunction: 'ease-in-out',
    animationIterationCount: 'infinite',
    animationDirection: 'alternate',
  };
  return animation as ViewStyle;
}

export function DriftingView({ drift, style, children }: PropsWithChildren<DriftingViewProps>) {
  const isMotionReduced = useReducedMotion();
  return <View style={[style, !isMotionReduced && getAnimationStyle(drift)]}>{children}</View>;
}
