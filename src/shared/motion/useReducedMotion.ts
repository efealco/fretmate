import { AccessibilityInfo } from 'react-native';
import { create } from 'zustand';

/** True until the setting is known, so nothing moves before we may move it. */
const useReducedMotionStore = create(() => ({ isReduced: true }));

function setIsReduced(isReduced: boolean): void {
  useReducedMotionStore.setState({ isReduced });
}

void AccessibilityInfo.isReduceMotionEnabled().then(setIsReduced);
AccessibilityInfo.addEventListener('reduceMotionChanged', setIsReduced);

/** Whether the system asks apps to avoid motion. */
export function useReducedMotion(): boolean {
  return useReducedMotionStore((state) => state.isReduced);
}
