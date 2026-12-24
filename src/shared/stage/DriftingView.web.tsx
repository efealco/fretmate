import type { PropsWithChildren } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useReducedMotion } from '@/shared/motion';

import type { Drift } from './driftTiming';

interface DriftingViewProps {
  drift: Drift;
  style?: StyleProp<ViewStyle>;
}

/**
 * React Native Web turns this into a CSS animation, which the browser runs off the main thread. It
 * does so only for registered styles, and it copies the keyframes as they are, so their values have
 * to be CSS. Registering the same style again costs nothing.
 */
function getAnimationStyle({ seconds, translateX, translateY, scale }: Drift): ViewStyle {
  const animation = {
    animationKeyframes: {
      to: { transform: `translate(${translateX}, ${translateY}) scale(${scale})` },
    },
    animationDuration: `${seconds}s`,
    animationTimingFunction: 'ease-in-out',
    animationIterationCount: 'infinite',
    animationDirection: 'alternate',
  };
  return StyleSheet.create({ animation: animation as ViewStyle }).animation;
}

export function DriftingView({ drift, style, children }: PropsWithChildren<DriftingViewProps>) {
  const isMotionReduced = useReducedMotion();
  return <View style={[style, !isMotionReduced && getAnimationStyle(drift)]}>{children}</View>;
}
