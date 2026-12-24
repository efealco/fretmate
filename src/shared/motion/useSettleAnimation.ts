import { useEffect, useState } from 'react';
import { Animated } from 'react-native';

import { useReducedMotion } from './useReducedMotion';

/** Critically damped: as fast as a spring gets without overshooting. */
const SETTLE_SPRING = { stiffness: 340, damping: 37, mass: 1 };

interface SettleOptions {
  /** Where the value starts when it is first used; without it, it starts at rest. */
  from?: number;
  onSettled?: () => void;
}

/**
 * An animated value that follows `target` like a string coming to rest. It jumps under reduced
 * motion. Driven from JavaScript, so it can feed any style, percentages included.
 */
export function useSettleAnimation(
  target: number,
  { from = target, onSettled }: SettleOptions = {},
): Animated.Value {
  const isMotionReduced = useReducedMotion();
  const [value] = useState(() => new Animated.Value(from));

  useEffect(() => {
    const animation = isMotionReduced
      ? Animated.timing(value, { toValue: target, duration: 0, useNativeDriver: false })
      : Animated.spring(value, { ...SETTLE_SPRING, toValue: target, useNativeDriver: false });
    animation.start(({ finished }) => {
      if (finished) onSettled?.();
    });
    return () => animation.stop();
  }, [value, target, isMotionReduced, onSettled]);

  return value;
}
