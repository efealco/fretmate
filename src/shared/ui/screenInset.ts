import { createContext, use } from 'react';

const ScreenInsetContext = createContext(0);

/** Set by the app shell: how much of the bottom of a screen lies behind the floating bar. */
export const ScreenInsetProvider = ScreenInsetContext.Provider;

export function useScreenInset(): number {
  return use(ScreenInsetContext);
}
