import { createContext, use, type PropsWithChildren } from 'react';

const MotionScopeContext = createContext(true);

interface MotionScopeProps {
  /** False pauses every frame loop inside, for example on a screen behind the current one. */
  isActive: boolean;
}

export function MotionScope({ isActive, children }: PropsWithChildren<MotionScopeProps>) {
  const isParentActive = use(MotionScopeContext);
  return <MotionScopeContext value={isActive && isParentActive}>{children}</MotionScopeContext>;
}

export function useIsMotionScopeActive(): boolean {
  return use(MotionScopeContext);
}
