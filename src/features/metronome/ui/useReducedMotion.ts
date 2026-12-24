import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/** Follows the system setting. True until it is known, so nothing moves before we may move it. */
export function useReducedMotion(): boolean {
  const [isReduced, setIsReduced] = useState(true);

  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setIsReduced);
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setIsReduced);
    return () => subscription.remove();
  }, []);

  return isReduced;
}
